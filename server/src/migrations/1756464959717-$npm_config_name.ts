import { MigrationInterface, QueryRunner } from 'typeorm';

export class ForceDropJerseyConstraint1756461700000
  implements MigrationInterface
{
  name = 'ForceDropJerseyConstraint1756461700000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log(
      '🔄 Force dropping ALL jersey_number constraints and indexes...',
    );

    // Drop all possible constraint names
    await queryRunner.query(`
      ALTER TABLE "tbl_players" 
      DROP CONSTRAINT IF EXISTS "tbl_players_jersey_number_key"
    `);

    await queryRunner.query(`
      ALTER TABLE "tbl_players" 
      DROP CONSTRAINT IF EXISTS "UQ_players_jersey_number"
    `);

    await queryRunner.query(`
      ALTER TABLE "tbl_players" 
      DROP CONSTRAINT IF EXISTS "tbl_players_jersey_number_unique"
    `);

    await queryRunner.query(`
      ALTER TABLE "tbl_players" 
      DROP CONSTRAINT IF EXISTS "players_jersey_number_key"
    `);

    // Drop all related indexes
    await queryRunner.query(`
      DROP INDEX IF EXISTS "tbl_players_jersey_number_key"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_players_jersey_number_unique"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "players_jersey_number_idx"
    `);

    // Verify constraints removed
    console.log('🔍 Checking remaining constraints...');
    const remainingConstraints = await queryRunner.query(`
      SELECT conname 
      FROM pg_constraint 
      WHERE conrelid = 'tbl_players'::regclass 
      AND contype = 'u'
      AND conname ILIKE '%jersey%'
    `);

    if (remainingConstraints.length > 0) {
      console.log(
        '⚠️ Warning: Some jersey constraints still exist:',
        remainingConstraints,
      );
    } else {
      console.log('✅ All jersey_number constraints successfully removed!');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log('🔄 Restoring jersey_number unique constraint...');

    await queryRunner.query(`
      ALTER TABLE "tbl_players" 
      ADD CONSTRAINT "tbl_players_jersey_number_key" 
      UNIQUE ("jersey_number")
    `);

    console.log('✅ Jersey number unique constraint restored!');
  }
}
