from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./database.db"
    API_KEY: str = "bRUZrZuS9aWNU9BJfQvN8i62KYrE7wi6wtu3pXhaD3ZJh6mBZn8TeESTUcmhRt5bR8NDqStgYdQ"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
