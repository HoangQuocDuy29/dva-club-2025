import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialDvaClubSchema1693123456789 implements MigrationInterface {
  name = 'InitialDvaClubSchema1693123456789';

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log('🔄 Running DVA Club initial migration...');

    // Create ENUMs (để tham khảo, nhưng không dùng trong tables)
    await queryRunner.query(`
      CREATE TYPE "user_roles" AS ENUM ('admin', 'coach', 'player');
      CREATE TYPE "genders" AS ENUM ('male', 'female');
      CREATE TYPE "positions" AS ENUM ('Outside Hitter', 'Opposite Hitter', 'Middle Blocker', 'Setter', 'Libero');
      CREATE TYPE "skill_levels" AS ENUM ('pro', 'middle');
    `);

    // Create users table (dùng VARCHAR thay vì ENUM)
    await queryRunner.query(`
      CREATE TABLE "tbl_users" (
        "id" serial PRIMARY KEY,
        "username" varchar(100) NOT NULL,
        "email" varchar(100) UNIQUE NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "role" varchar(20) NOT NULL,
        "is_active" boolean DEFAULT true,
        "last_login" timestamp,
        "created_at" timestamp DEFAULT (now()),
        "updated_at" timestamp DEFAULT (now())
      );
    `);

    // Create players table (dùng VARCHAR)
    await queryRunner.query(`
      CREATE TABLE "tbl_players" (
        "id" serial PRIMARY KEY,
        "user_id" integer UNIQUE NOT NULL,
        "first_name" varchar(50) NOT NULL,
        "last_name" varchar(50) NOT NULL,
        "gender" varchar(10) NOT NULL,
        "date_of_birth" date NOT NULL,
        "height" integer,
        "hometown" varchar(100),
        "phone" varchar(20),
        "facebook_link" varchar(255),
        "position" varchar(30) NOT NULL,
        "jersey_number" integer UNIQUE NOT NULL,
        "skill_level" varchar(20) NOT NULL,
        "avatar_url" varchar(500),
        "join_date" date NOT NULL,
        "created_at" timestamp DEFAULT (now()),
        "updated_at" timestamp DEFAULT (now())
      );
    `);

    // Create teams table
    await queryRunner.query(`
      CREATE TABLE "tbl_teams" (
        "id" serial PRIMARY KEY,
        "name" varchar(50) NOT NULL,
        "gender" varchar(10) NOT NULL,
        "description" text,
        "created_at" timestamp DEFAULT (now()),
        "updated_at" timestamp DEFAULT (now())
      );
    `);

    // Create team_players table
    await queryRunner.query(`
      CREATE TABLE "tbl_team_players" (
        "id" serial PRIMARY KEY,
        "team_id" integer NOT NULL,
        "player_id" integer NOT NULL,
        "is_captain" boolean DEFAULT false,
        "joined_team_date" date NOT NULL,
        "created_at" timestamp DEFAULT (now())
      );
    `);

    // Create refresh_tokens table
    await queryRunner.query(`
      CREATE TABLE "tbl_refresh_tokens" (
        "id" serial PRIMARY KEY,
        "user_id" integer NOT NULL,
        "token" varchar(500) NOT NULL,
        "expires_at" timestamp NOT NULL,
        "created_at" timestamp DEFAULT (now())
      );
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX "idx_users_email" ON "tbl_users" ("email");
      CREATE INDEX "idx_users_role" ON "tbl_users" ("role");
      CREATE INDEX "idx_users_active" ON "tbl_users" ("is_active");
      CREATE INDEX "idx_players_user_id" ON "tbl_players" ("user_id");
      CREATE INDEX "idx_players_gender" ON "tbl_players" ("gender");
      CREATE INDEX "idx_players_position" ON "tbl_players" ("position");
      CREATE INDEX "idx_players_jersey_unique" ON "tbl_players" ("jersey_number");
      CREATE INDEX "idx_teams_gender" ON "tbl_teams" ("gender");
      CREATE UNIQUE INDEX "idx_team_players_unique" ON "tbl_team_players" ("team_id", "player_id");
      CREATE INDEX "idx_refresh_tokens_user" ON "tbl_refresh_tokens" ("user_id");
      CREATE INDEX "idx_refresh_tokens_token" ON "tbl_refresh_tokens" ("token");
    `);

    // Add column comments
    await queryRunner.query(`
      COMMENT ON COLUMN "tbl_users"."username" IS 'Họ và tên của player';
      COMMENT ON COLUMN "tbl_users"."role" IS 'admin, coach, player';
      COMMENT ON COLUMN "tbl_players"."gender" IS 'male, female';
      COMMENT ON COLUMN "tbl_players"."height" IS 'Chiều cao tính bằng cm';
      COMMENT ON COLUMN "tbl_players"."hometown" IS 'Quê quán';
      COMMENT ON COLUMN "tbl_players"."position" IS 'Outside Hitter, Opposite Hitter, Middle Blocker, Setter, Libero';
      COMMENT ON COLUMN "tbl_players"."jersey_number" IS 'Số áo';
      COMMENT ON COLUMN "tbl_players"."skill_level" IS 'pro, middle';
      COMMENT ON COLUMN "tbl_players"."avatar_url" IS 'Link ảnh từ Cloudinary';
      COMMENT ON COLUMN "tbl_players"."join_date" IS 'Ngày gia nhập CLB';
      COMMENT ON COLUMN "tbl_teams"."name" IS 'Tên đội: Nam hoặc Nữ';
      COMMENT ON COLUMN "tbl_teams"."gender" IS 'male, female';
    `);

    // Add foreign keys (không có ON DELETE CASCADE)
    await queryRunner.query(`
      ALTER TABLE "tbl_players" ADD FOREIGN KEY ("user_id") REFERENCES "tbl_users" ("id");
      ALTER TABLE "tbl_team_players" ADD FOREIGN KEY ("team_id") REFERENCES "tbl_teams" ("id");
      ALTER TABLE "tbl_team_players" ADD FOREIGN KEY ("player_id") REFERENCES "tbl_players" ("id");
      ALTER TABLE "tbl_refresh_tokens" ADD FOREIGN KEY ("user_id") REFERENCES "tbl_users" ("id");
    `);

    console.log('✅ DVA Club initial migration completed!');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log('🔄 Reverting DVA Club migration...');

    // Drop foreign key constraints first (cần tên constraint để drop)
    await queryRunner.query(
      `ALTER TABLE "tbl_refresh_tokens" DROP CONSTRAINT IF EXISTS "tbl_refresh_tokens_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tbl_team_players" DROP CONSTRAINT IF EXISTS "tbl_team_players_player_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tbl_team_players" DROP CONSTRAINT IF EXISTS "tbl_team_players_team_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tbl_players" DROP CONSTRAINT IF EXISTS "tbl_players_user_id_fkey"`,
    );

    // Drop tables
    await queryRunner.query(`DROP TABLE "tbl_refresh_tokens"`);
    await queryRunner.query(`DROP TABLE "tbl_team_players"`);
    await queryRunner.query(`DROP TABLE "tbl_teams"`);
    await queryRunner.query(`DROP TABLE "tbl_players"`);
    await queryRunner.query(`DROP TABLE "tbl_users"`);

    // Drop enums
    await queryRunner.query(`DROP TYPE "skill_levels"`);
    await queryRunner.query(`DROP TYPE "positions"`);
    await queryRunner.query(`DROP TYPE "genders"`);
    await queryRunner.query(`DROP TYPE "user_roles"`);

    console.log('✅ DVA Club migration reverted!');
  }
}
