# Ticket Manager

## Project Structure

```text
ticket-queue/
├── backend/
│   ├── database/
│   │   ├── ticket-assessment-data.sqlite
│   │   └── ticket-assessment-data.backup.sqlite
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   │   ├── appError.ts
│   │   │   └── database.ts
│   │   ├── middleware/
│   │   │   ├── errorMiddleware.ts
│   │   │   ├── notFoundMiddleware.ts
│   │   │   └── validateMiddleware.ts
│   │   ├── routes/
│   │   │   ├── health/
│   │   │   │   └── index.ts
│   │   │   ├── users/
│   │   │   │   ├── index.ts
│   │   │   │   └── queries.ts
│   │   │   └── tickets/
│   │   │       ├── dto.ts
│   │   │       ├── index.ts
│   │   │       ├── interface.ts
│   │   │       └── queries.ts
│   │   ├── utils/
│   │   │   ├── constants.ts
│   │   │   ├── date.ts
│   │   │   ├── errorResponse.ts
│   │   │   ├── pagination.ts
│   │   │   └── validation.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   │   └── apiTest.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── tickets/[ticketId]/page.tsx
│   │   │   ├── globals.css
│   │   │   ├── icon.svg
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── detail/
│   │   │   └── queue/
│   │   ├── constants/
│   │   │   ├── apiConstants.ts
│   │   │   ├── ticketConstants.ts
│   │   │   └── ticketEnums.ts
│   │   ├── hooks/
│   │   │   ├── useDebouncedValue.ts
│   │   │   ├── useTicketDetail.ts
│   │   │   ├── useTicketFormState.ts
│   │   │   ├── useTicketQueue.ts
│   │   │   └── useTicketUpdate.ts
│   │   ├── types/
│   │   │   └── ticketTypes.ts
│   │   └── utils/
│   │       ├── apiClient.ts
│   │       ├── date.ts
│   │       ├── query.ts
│   │       ├── ticketApi.ts
│   │       └── validation.ts
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
├── IMPLEMENTATION_STATUS.md
└── README.md
```

## How to Run

<!-- Make sure Node is installed. -->

### 1. Backend (port `4000`)

```bash
cd backend
npm install
npm run prisma:generate
npm run dev
```

Run tests:

```bash
npm test
```

### 2. Frontend (port `3000`)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.