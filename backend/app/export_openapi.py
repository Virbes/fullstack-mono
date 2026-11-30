import json

from app.main import app


def main() -> None:
    print(json.dumps(app.openapi(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()

# [BACKEND]: uv run python -m app.export_openapi > ../frontend/openapi.json
# [FRONTEND]: npm run gen:api
