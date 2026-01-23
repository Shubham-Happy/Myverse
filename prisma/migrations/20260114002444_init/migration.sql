-- CreateTable
CREATE TABLE "document_templates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "risk_level" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "template_html" TEXT NOT NULL,
    "schema_json" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "generated_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "template_id" TEXT NOT NULL,
    "user_id" TEXT,
    "input_data_json" TEXT NOT NULL,
    "pdf_path" TEXT,
    "share_token" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'GENERATED',
    "error_message" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" DATETIME,
    CONSTRAINT "generated_documents_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "document_templates" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "document_templates_slug_key" ON "document_templates"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "generated_documents_share_token_key" ON "generated_documents"("share_token");

-- CreateIndex
CREATE INDEX "generated_documents_share_token_idx" ON "generated_documents"("share_token");
