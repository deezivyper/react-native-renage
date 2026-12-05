import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1796386797932 implements MigrationInterface {
    name = 'InitialMigration1796386797932'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "refresh_token" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tokenHash" character varying NOT NULL, "userId" uuid NOT NULL, "familyId" character varying NOT NULL, "expiresAt" TIMESTAMP NOT NULL, "familyExpiresAt" TIMESTAMP NOT NULL, "usedAt" TIMESTAMP, "revokedAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b575dd3c21fb0831013c909e7fe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b803086815f2d539fe7a0349d1" ON "refresh_token"  ("familyId") `);
        await queryRunner.query(`CREATE INDEX "IDX_8e913e288156c133999341156a" ON "refresh_token"  ("userId") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_204f27bcee2b705b8230beaf41" ON "refresh_token"  ("tokenHash") `);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "email" character varying NOT NULL, "isEmailVerified" boolean NOT NULL DEFAULT false, "password" character varying NOT NULL, "pendingEmail" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_8537282eff24f8572d60956baaf" UNIQUE ("pendingEmail"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."verification_purpose_enum" AS ENUM('registration', 'email_change', 'password_reset')`);
        await queryRunner.query(`CREATE TABLE "email_verification_challenges" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "purpose" "public"."verification_purpose_enum" NOT NULL, "targetEmail" character varying(320), "codeHash" character varying(64) NOT NULL, "attempts" integer NOT NULL DEFAULT '0', "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "consumedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_19ce6413776df5c3a323a94f444" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_challenge_expiration" ON "email_verification_challenges"  ("expiresAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_challenge_user_purpose_created" ON "email_verification_challenges"  ("userId", "purpose", "createdAt") `);
        await queryRunner.query(`ALTER TABLE "refresh_token" ADD CONSTRAINT "FK_8e913e288156c133999341156ad" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "email_verification_challenges" ADD CONSTRAINT "FK_8ed737ee0a82b9861c1b62a56bd" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "email_verification_challenges" DROP CONSTRAINT "FK_8ed737ee0a82b9861c1b62a56bd"`);
        await queryRunner.query(`ALTER TABLE "refresh_token" DROP CONSTRAINT "FK_8e913e288156c133999341156ad"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_challenge_user_purpose_created"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_challenge_expiration"`);
        await queryRunner.query(`DROP TABLE "email_verification_challenges"`);
        await queryRunner.query(`DROP TYPE "public"."verification_purpose_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_204f27bcee2b705b8230beaf41"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8e913e288156c133999341156a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b803086815f2d539fe7a0349d1"`);
        await queryRunner.query(`DROP TABLE "refresh_token"`);
    }

}
