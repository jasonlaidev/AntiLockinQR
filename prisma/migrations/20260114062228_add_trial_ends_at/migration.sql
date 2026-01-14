-- AlterTable
ALTER TABLE "shops" ADD COLUMN     "trial_ends_at" TIMESTAMP(3),
ALTER COLUMN "plan" SET DEFAULT 'TRIAL';
