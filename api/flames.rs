use axum::{extract::Json, http::StatusCode, routing::post, Router};
use serde::{Deserialize, Serialize};
use tower::ServiceBuilder;
use vercel_runtime::{axum::VercelLayer, Error};

#[derive(Deserialize)]
struct Names {
    first: String,
    second: String,
}
#[derive(Serialize)]
struct Answer {
    result: Option<&'static str>,
    letter: Option<char>,
    count: usize,
    message: Option<&'static str>,
}

async fn calculate(Json(names): Json<Names>) -> Result<Json<Answer>, (StatusCode, &'static str)> {
    if names.first.trim().is_empty() || names.second.trim().is_empty() {
        return Err((StatusCode::BAD_REQUEST, "Please enter both names."));
    }
    if names.first.chars().count() > 100 || names.second.chars().count() > 100 {
        return Err((
            StatusCode::BAD_REQUEST,
            "Names must be 100 characters or fewer.",
        ));
    }
    let answer = match flames_app::calculate(&names.first, &names.second) {
        Some((result, letter, count)) => Answer {
            result: Some(result),
            letter: Some(letter),
            count,
            message: None,
        },
        None => Answer {
            result: None,
            letter: None,
            count: 0,
            message: Some("All the letters matched, so there's no FLAMES result for these names."),
        },
    };
    Ok(Json(answer))
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    let router = Router::new().route("/api/flames", post(calculate));
    vercel_runtime::run(
        ServiceBuilder::new()
            .layer(VercelLayer::new())
            .service(router),
    )
    .await
}
