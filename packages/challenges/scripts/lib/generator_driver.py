# Executa generator.py de um desafio com semente determinística e imprime os casos em JSON.
# Uso: python3.8 generator_driver.py <generator.py> <seed>
import importlib.util
import json
import random
import sys

spec = importlib.util.spec_from_file_location("generator", sys.argv[1])
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
cases = module.generate(random.Random(int(sys.argv[2])))
for case in cases:
    if set(case) - {"args", "note", "skip_brute"}:
        raise SystemExit("caso com chaves inesperadas: {}".format(sorted(case)))
print(json.dumps(cases))
