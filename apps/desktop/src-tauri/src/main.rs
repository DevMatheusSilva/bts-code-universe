// Sem janela de console extra no Windows (em debug ela fica, para ver os logs).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! Shell desktop: sobe a API empacotada (sidecar `node` + `api/main.cjs`) numa porta livre, com o banco na pasta
//! de dados do app, e abre a interface web apontando para ela. A API sai sozinha quando o stdin fecha, ou seja,
//! quando este processo termina, mesmo que caia.

use std::fs::{self, File};
use std::net::{TcpListener, TcpStream};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::webview::NewWindowResponse;
use tauri::{AppHandle, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

/// Origem da interface, liberada no CORS da API.
const ORIGIN: &str = if cfg!(debug_assertions) {
    "http://localhost:5173"
} else if cfg!(windows) {
    "http://tauri.localhost"
} else {
    "tauri://localhost"
};

struct Api(Mutex<Option<Child>>);

fn main() {
    let app = tauri::Builder::default()
        .setup(|app| {
            let port = TcpListener::bind("127.0.0.1:0")?.local_addr()?.port();
            // Token desta abertura: só a página do app o conhece, então outras páginas do navegador não usam a API.
            let mut bytes = [0u8; 32];
            getrandom::fill(&mut bytes).map_err(|e| e.to_string())?;
            let token: String = bytes.iter().map(|b| format!("{b:02x}")).collect();
            let child = start_api(app.handle(), port, &token)?;
            app.manage(Api(Mutex::new(Some(child))));

            WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("BTS Code Universe")
                .inner_size(1280.0, 820.0)
                .min_inner_size(900.0, 600.0)
                .visible(false)
                .initialization_script(format!(
                    "window.__BTS_API_URL__ = 'http://127.0.0.1:{port}/api'; window.__BTS_API_TOKEN__ = '{token}';"
                ))
                // Links externos (target=_blank, window.open) abrem no navegador padrão.
                .on_new_window(|url, _| {
                    if matches!(url.scheme(), "http" | "https") {
                        let _ = tauri_plugin_opener::open_url(url.as_str(), None::<&str>);
                    }
                    NewWindowResponse::Deny
                })
                .build()?;

            let handle = app.handle().clone();
            std::thread::spawn(move || show_when_ready(&handle, port));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("falha ao iniciar o app");

    app.run(|handle, event| {
        if let RunEvent::Exit = event {
            if let Some(mut api) = handle.state::<Api>().0.lock().unwrap().take() {
                let _ = api.kill();
            }
        }
    });
}

/// API com banco e log (`api.log`, refeito a cada abertura) na pasta de dados do app.
fn start_api(app: &AppHandle, port: u16, token: &str) -> Result<Child, Box<dyn std::error::Error>> {
    let data = app.path().app_data_dir()?;
    fs::create_dir_all(&data)?;
    let api = app.path().resource_dir()?.join("api");
    let db = data.join("bts.db");
    if !db.exists() {
        // Primeira abertura: parte do banco já migrado e com os desafios, gerado no build. Se faltar, a API faz o
        // seed completo (alguns segundos).
        let _ = fs::copy(api.join("seed.db"), &db);
    }
    // O Tauri põe o externalBin ao lado do executável, sem o sufixo do target.
    let node = std::env::current_exe()?.with_file_name(if cfg!(windows) { "node.exe" } else { "node" });
    let log = File::create(data.join("api.log"))?;

    let mut cmd = Command::new(node);
    cmd.arg(api.join("main.cjs"))
        .current_dir(&data)
        .env_remove("NODE_OPTIONS")
        .env("NODE_ENV", "production")
        .env("DATABASE_URL", format!("file:{}", db.display()))
        .env("API_HOST", "127.0.0.1")
        .env("API_PORT", port.to_string())
        .env("API_TOKEN", token)
        .env("FRONTEND_URL", ORIGIN)
        .env("EXIT_ON_STDIN_END", "true")
        // O Python roda de uma cópia na pasta de dados: a pasta de instalação nunca é alterada.
        .env("PYTHON_WASI_RUNTIME_DIR", data.join("python-wasi"))
        .stdin(Stdio::piped())
        .stdout(log.try_clone()?)
        .stderr(log);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    Ok(cmd.spawn()?)
}

/// Mostra a janela quando a API aceita conexões (ela só ouve depois de migrar e fazer o seed), se ela sair,
/// ou após 60 s: nesses casos a interface mostra que a API está fora do ar, e o motivo fica no api.log.
fn show_when_ready(app: &AppHandle, port: u16) {
    let deadline = Instant::now() + Duration::from_secs(60);
    while Instant::now() < deadline && TcpStream::connect(("127.0.0.1", port)).is_err() {
        let exited = app.state::<Api>().0.lock().unwrap().as_mut().is_none_or(|c| !matches!(c.try_wait(), Ok(None)));
        if exited {
            break;
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}
