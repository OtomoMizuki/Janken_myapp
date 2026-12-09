# Janken App

Java / Spring Boot で作成したジャンケンアプリです。ランキングの保存に PostgreSQL を使用します。

## 必要なもの

- JDK 24
- Maven
- PostgreSQL

## 起動方法

1. PostgreSQL でアプリ用のデータベースとユーザーを用意します。既定の接続設定はデータベース `janken_db`、ユーザー `janken`、ポート `5437` です。異なる設定を使う場合は、後述の環境変数で接続先を変更してください。
2. プロジェクト直下で環境設定ファイルを作成します。

   ```powershell
   Copy-Item .env.example .env
   ```

3. `.env` を開き、`DB_PASSWORD` を PostgreSQL のユーザーに設定したパスワードに置き換えます。`.env` は秘密情報を含むため、共有したり Git に追加したりしないでください。
4. プロジェクト直下でアプリを起動します。

   ```powershell
   mvn spring-boot:run
   ```

5. ブラウザーで `http://localhost:8081` を開きます。ランキング用テーブルは初回起動時に `schema.sql` から作成されます。`http://localhost:8081/api/health` でデータベース接続を確認できます。

## 接続設定

`.env` または実行環境の環境変数で次の値を設定できます。

| 変数 | 既定値 | 説明 |
| --- | --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5437/janken_db` | PostgreSQL の JDBC 接続 URL |
| `DB_USERNAME` | `janken` | PostgreSQL のユーザー名 |
| `DB_PASSWORD` | なし | PostgreSQL のパスワード |
| `DB_NAME` | `janken_db` | `DB_URL` を指定しない場合に使うデータベース名 |
| `SERVER_PORT` | `8081` | Web アプリの待ち受けポート |

初回ビルドでは Maven が依存ライブラリを取得するため、インターネット接続が必要です。
