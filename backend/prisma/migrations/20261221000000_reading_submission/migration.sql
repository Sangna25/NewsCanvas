CREATE TABLE "ReadingSubmission" (
    "userId" INTEGER NOT NULL,
    "requestId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReadingSubmission_pkey" PRIMARY KEY ("userId", "requestId"),
    CONSTRAINT "ReadingSubmission_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
