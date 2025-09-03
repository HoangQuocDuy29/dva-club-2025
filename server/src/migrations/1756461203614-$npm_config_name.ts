import { MigrationInterface, QueryRunner } from 'typeorm';

export class $npmConfigName1756461203614 implements MigrationInterface {
  name = 'RemoveJerseyUniqueConstraint1756461500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log('🔄 Removing jersey_number unique constraint...');

    // Drop unique constraint on jersey_number
    await queryRunner.query(`
            ALTER TABLE "tbl_players" 
            DROP CONSTRAINT IF EXISTS "UQ_players_jersey_number"
        `);

    // Drop unique index if exists
    await queryRunner.query(`
            DROP INDEX IF EXISTS "idx_players_jersey_number_unique"
        `);

    console.log('✅ Jersey number unique constraint removed!');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log('🔄 Restoring jersey_number unique constraint...');

    // Add back unique constraint
    await queryRunner.query(`
            ALTER TABLE "tbl_players" 
            ADD CONSTRAINT "UQ_players_jersey_number" 
            UNIQUE ("jersey_number")
        `);

    console.log('✅ Jersey number unique constraint restored!');
  }
}
