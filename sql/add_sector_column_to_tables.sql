-- SQL script to add a 'sector' column to the 'chatbots' and 'modal_configurations' tables

ALTER TABLE "chatbots"
ADD COLUMN "sector" TEXT;

ALTER TABLE "modal_configurations"
ADD COLUMN "sector" TEXT;
