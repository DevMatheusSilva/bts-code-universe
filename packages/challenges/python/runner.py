# BTS Code Universe — harness de execução Python.
#
# Roda no Python WASI (CPython 3.14 em WebAssembly). Compatível com Python 3.8+.
# O backend injeta três constantes no topo deste arquivo:
#   __BTS_SOURCE__   código do aluno (string)
#   __BTS_CONFIG__   { "function": str, "params": [TypeNode], "returns": TypeNode, "timeLimit": float }
#   __BTS_MARKER__   prefixo da linha de resultado
# Os casos de teste chegam pelo stdin: { "tests": [ [arg1, arg2, ...], ... ] }.
# Andamento: MARKER + ">" antes de cada teste e MARKER + "+" + resultado depois. Sem signal.setitimer
# (WASI), é com isso que o host aplica o prazo por teste e aproveita os testes que já terminaram.
#
# Saídas esperadas NUNCA chegam aqui: a comparação acontece no backend.

import __future__
import io
import json
import signal
import sys
import time
import traceback
import typing
from contextlib import redirect_stderr, redirect_stdout

MAX_CAPTURE = 2000          # caracteres de stdout/stderr guardados por teste
MAX_NODES = 200000          # proteção contra listas ligadas com ciclo
USER_FILE = "solution.py"


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    def __repr__(self):
        return "ListNode({!r})".format(self.val)


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self):
        return "TreeNode({!r})".format(self.val)


class _BtsTimeout(BaseException):
    """BaseException para não ser engolida por `except Exception` do aluno."""


class _BtsOutputError(Exception):
    pass


# ── Conversão de entradas ────────────────────────────────────────────────────

def build_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head


def build_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i, qi = 1, 0
    while i < len(values) and qi < len(queue):
        node = queue[qi]
        qi += 1
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1
    return root


def to_python(value, t):
    k = t["k"]
    if value is None:
        return None
    if k == "listnode":
        return build_list(value)
    if k == "treenode":
        return build_tree(value)
    if k == "opt":
        return to_python(value, t["of"])
    if k == "list":
        return [to_python(v, t["of"]) for v in value]
    if k == "dict":
        return {key: to_python(v, t["of"]) for key, v in value.items()}
    if k == "float":
        return float(value)
    return value


# ── Conversão de saídas ──────────────────────────────────────────────────────

def dump_list(node):
    out = []
    seen = 0
    while node is not None:
        if not isinstance(node, ListNode):
            raise _BtsOutputError("A lista ligada contém algo que não é ListNode.")
        out.append(node.val)
        node = node.next
        seen += 1
        if seen > MAX_NODES:
            raise _BtsOutputError("A lista ligada retornada parece ter um ciclo.")
    return out


def dump_tree(root):
    if root is None:
        return []
    out = []
    queue = [root]
    qi = 0
    while qi < len(queue):
        node = queue[qi]
        qi += 1
        if qi > MAX_NODES:
            raise _BtsOutputError("A árvore retornada é grande demais ou tem um ciclo.")
        if node is None:
            out.append(None)
            continue
        if not isinstance(node, TreeNode):
            raise _BtsOutputError("A árvore contém algo que não é TreeNode.")
        out.append(node.val)
        queue.append(node.left)
        queue.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out


def to_json(value, t):
    """Converte o retorno para JSON conforme o tipo declarado."""
    k = t["k"]
    if k == "opt":
        if t["of"]["k"] in ("listnode", "treenode"):
            return to_json(value, t["of"])  # lista/árvore vazia é [] com ou sem Optional
        return None if value is None else to_json(value, t["of"])
    if k == "listnode":
        if value is None:
            return []
        if not isinstance(value, ListNode):
            raise _BtsOutputError("Era esperado um ListNode (ou None), mas veio {}.".format(type(value).__name__))
        return dump_list(value)
    if k == "treenode":
        if value is None:
            return []
        if not isinstance(value, TreeNode):
            raise _BtsOutputError("Era esperado um TreeNode (ou None), mas veio {}.".format(type(value).__name__))
        return dump_tree(value)
    return plain(value)


def plain(value):
    """Valores comuns: aceita list/tuple; recusa tipos que não viram JSON com clareza."""
    if value is None or isinstance(value, (bool, str)):
        return value
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        if value != value or value in (float("inf"), float("-inf")):
            raise _BtsOutputError("O resultado contém NaN ou infinito.")
        return value
    if isinstance(value, (list, tuple)):
        return [plain(v) for v in value]
    if isinstance(value, dict):
        result = {}
        for key, v in value.items():
            if not isinstance(key, str):
                raise _BtsOutputError("As chaves do dicionário retornado devem ser strings.")
            result[key] = plain(v)
        return result
    if isinstance(value, (set, frozenset)):
        raise _BtsOutputError("Retorne uma lista em vez de um set.")
    raise _BtsOutputError("Tipo de retorno não suportado: {}.".format(type(value).__name__))


# ── Execução ─────────────────────────────────────────────────────────────────

def clip(text):
    if len(text) <= MAX_CAPTURE:
        return text
    return text[:MAX_CAPTURE] + "\n… (saída cortada)"


def user_traceback(exc):
    """Traceback apenas com os quadros do código do aluno (sem o harness)."""
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == USER_FILE]
    lines = []
    if frames:
        lines.append("Traceback (most recent call last):")
        lines.extend(traceback.format_list(frames))
    lines.extend(traceback.format_exception_only(type(exc), exc))
    return clip("".join(lines).rstrip())


def _on_timeout(signum, frame):
    raise _BtsTimeout()


def emit(payload):
    sys.__stdout__.write("\n" + __BTS_MARKER__ + json.dumps(payload, ensure_ascii=False) + "\n")
    sys.__stdout__.flush()


def progress(tag, payload=""):
    sys.__stdout__.write("\n" + __BTS_MARKER__ + tag + payload + "\n")
    sys.__stdout__.flush()


def main():
    config = __BTS_CONFIG__
    tests = json.loads(sys.stdin.read() or "{}").get("tests", [])
    result = {"v": 1, "setup": None, "results": []}

    namespace = {"__name__": "solution", "__builtins__": __builtins__, "ListNode": ListNode, "TreeNode": TreeNode}
    for name in ("List", "Dict", "Optional", "Tuple", "Set", "Any"):
        namespace[name] = getattr(typing, name)

    try:
        code = compile(__BTS_SOURCE__, USER_FILE, "exec", flags=__future__.annotations.compiler_flag, dont_inherit=True)
    except SyntaxError as exc:
        detail = "".join(traceback.format_exception_only(type(exc), exc)).rstrip()
        result["setup"] = {"kind": "syntax", "line": exc.lineno, "message": clip(detail)}
        emit(result)
        return

    setup_out = io.StringIO()
    try:
        with redirect_stdout(setup_out), redirect_stderr(setup_out):
            exec(code, namespace)
    except BaseException as exc:  # noqa: B902 — erro no nível do módulo do aluno
        result["setup"] = {"kind": "module", "message": user_traceback(exc)}
        emit(result)
        return

    fn = namespace.get(config["function"])
    if not callable(fn):
        result["setup"] = {
            "kind": "missing_function",
            "message": "A função `{}` não foi encontrada. Não renomeie a função do código inicial.".format(config["function"]),
        }
        emit(result)
        return

    use_timer = hasattr(signal, "setitimer")
    if use_timer:
        signal.signal(signal.SIGPROF, _on_timeout)
    # 6000: abaixo do ponto em que o Python 3.8 estoura a pilha C (~10k com 8 MB),
    # então recursão infinita vira RecursionError legível em vez de SIGSEGV.
    sys.setrecursionlimit(6000)

    for raw_args in tests:
        out = io.StringIO()
        err = io.StringIO()
        entry = {}
        try:
            args = [to_python(v, t) for v, t in zip(raw_args, config["params"])]
        except Exception as exc:  # erro do harness/conteúdo, não do aluno
            entry = {"status": "internal", "message": "Falha ao preparar o teste: {}".format(exc)}
            result["results"].append(entry)
            progress("+", json.dumps(entry, ensure_ascii=False))
            continue
        progress(">")
        start = time.perf_counter()
        if use_timer:
            signal.setitimer(signal.ITIMER_PROF, config["timeLimit"])
        try:
            with redirect_stdout(out), redirect_stderr(err):
                value = fn(*args)
            if use_timer:
                signal.setitimer(signal.ITIMER_PROF, 0)
            entry = {"status": "ok", "value": to_json(value, config["returns"])}
        except _BtsTimeout:
            entry = {"status": "timeout"}
        except _BtsOutputError as exc:
            entry = {"status": "bad_output", "message": str(exc)}
        except RecursionError as exc:
            entry = {"status": "error", "message": user_traceback(exc) + "\n\nDica: a recursão foi fundo demais. Existe um caso base que nunca é alcançado?"}
        except BaseException as exc:  # noqa: B902 — inclui SystemExit/KeyboardInterrupt do aluno
            entry = {"status": "error", "message": user_traceback(exc)}
        finally:
            if use_timer:
                signal.setitimer(signal.ITIMER_PROF, 0)
        entry["timeMs"] = round((time.perf_counter() - start) * 1000, 3)
        if out.getvalue():
            entry["stdout"] = clip(out.getvalue())
        if err.getvalue():
            entry["stderr"] = clip(err.getvalue())
        result["results"].append(entry)
        progress("+", json.dumps(entry, ensure_ascii=False))
        if entry["status"] == "timeout":
            break  # demais testes seriam lentos também; poupa o sandbox

    emit(result)


main()
