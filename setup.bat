@echo off
echo Setting up GraphQL Prisma API...
echo.

echo 1. Checking if PostgreSQL database exists...
echo Make sure to run: CREATE DATABASE graphql_api; in PostgreSQL first
echo.

echo 2. Installing dependencies...
npm install
if errorlevel 1 (
    echo ERROR: npm install failed - check if you have enough disk space
    pause
    exit /b 1
)

echo 3. Generating Prisma client...
npx prisma generate
if errorlevel 1 (
    echo ERROR: prisma generate failed
    pause
    exit /b 1
)

echo 4. Running database migrations...
npx prisma migrate dev --name init
if errorlevel 1 (
    echo ERROR: prisma migrate failed - check database connection in .env
    pause
    exit /b 1
)

echo 5. Testing database connection...
node test-db.js

echo.
echo Setup complete! You can now run:
echo npm run dev
echo.
echo Then open: http://localhost:4000/graphql
pause