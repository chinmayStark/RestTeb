import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const PASSWORD = "password123";

const users = [
  { email: "owner@vibethon.test", name: "Demo Owner", phone: "9000000001" },
  { email: "manager@vibethon.test", name: "Demo Manager", phone: "9000000002" },
  { email: "waiter@vibethon.test", name: "Demo Waiter", phone: "9000000003" },
  { email: "customer1@vibethon.test", name: "Customer One", phone: "9000000004" },
  { email: "customer2@vibethon.test", name: "Customer Two", phone: "9000000005" },
] as const;

async function upsertUser(
  email: string,
  name: string,
  phone: string,
  passwordHash: string,
) {
  return prisma.user.upsert({
    where: { email },
    update: { name, phone, passwordHash },
    create: { email, name, phone, passwordHash },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const [owner, manager, waiter, customer1, customer2] = await Promise.all(
    users.map((u) => upsertUser(u.email, u.name, u.phone, passwordHash)),
  );

  const restaurant = await prisma.restaurant.upsert({
    where: { id: "00000000-0000-4000-8000-000000000001" },
    update: {
      name: "Demo Bistro",
      description: "Sample restaurant for local demos",
      address: "12 Market Street",
      phone: "9111111111",
      email: "hello@demobistro.test",
      openingTime: "10:00",
      closingTime: "22:00",
      isActive: true,
    },
    create: {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Demo Bistro",
      description: "Sample restaurant for local demos",
      address: "12 Market Street",
      phone: "9111111111",
      email: "hello@demobistro.test",
      openingTime: "10:00",
      closingTime: "22:00",
      timezone: "Asia/Kolkata",
      isActive: true,
    },
  });

  const staff = [
    { userId: owner!.id, role: "OWNER" as const },
    { userId: manager!.id, role: "MANAGER" as const },
    { userId: waiter!.id, role: "WAITER" as const },
  ];

  for (const member of staff) {
    await prisma.restaurantUser.upsert({
      where: {
        restaurantId_userId: {
          restaurantId: restaurant.id,
          userId: member.userId,
        },
      },
      update: { role: member.role, status: "ACTIVE" },
      create: {
        restaurantId: restaurant.id,
        userId: member.userId,
        role: member.role,
        status: "ACTIVE",
      },
    });
  }

  for (let day = 0; day <= 6; day += 1) {
    await prisma.restaurantOperatingHours.upsert({
      where: {
        restaurantId_dayOfWeek: {
          restaurantId: restaurant.id,
          dayOfWeek: day,
        },
      },
      update: {
        openingTime: "10:00",
        closingTime: "22:00",
        isClosed: false,
      },
      create: {
        restaurantId: restaurant.id,
        dayOfWeek: day,
        openingTime: "10:00",
        closingTime: "22:00",
        isClosed: false,
      },
    });
  }

  let floor = await prisma.restaurantFloor.findFirst({
    where: { restaurantId: restaurant.id, name: "Main Floor", isActive: true },
  });
  if (!floor) {
    floor = await prisma.restaurantFloor.create({
      data: {
        restaurantId: restaurant.id,
        name: "Main Floor",
        description: "Seeded demo layout",
        width: 24,
        height: 16,
        unit: "METER",
        gridSize: 0.5,
        backgroundColor: "#F8F6F0",
        boundary: [
          { x: 0, y: 0 },
          { x: 24, y: 0 },
          { x: 24, y: 16 },
          { x: 0, y: 16 },
        ],
      },
    });
  }

  await prisma.floorPlanElement.deleteMany({ where: { floorId: floor.id } });
  await prisma.floorPlanElement.createMany({
    data: [
      {
        floorId: floor.id,
        elementType: "WALL",
        label: "North wall",
        x: 0,
        y: 0,
        width: 24,
        height: 0.25,
        rotation: 0,
      },
      {
        floorId: floor.id,
        elementType: "WALL",
        label: "South wall",
        x: 0,
        y: 15.75,
        width: 24,
        height: 0.25,
        rotation: 0,
      },
      {
        floorId: floor.id,
        elementType: "ENTRANCE",
        label: "Entrance",
        x: 10.5,
        y: 15.5,
        width: 3,
        height: 0.4,
        rotation: 0,
      },
      {
        floorId: floor.id,
        elementType: "BAR",
        label: "Bar",
        x: 1,
        y: 1,
        width: 6,
        height: 1.2,
        rotation: 0,
      },
      {
        floorId: floor.id,
        elementType: "RECEPTION",
        label: "Host",
        x: 18,
        y: 13.5,
        width: 2.5,
        height: 1.2,
        rotation: 0,
      },
    ],
  });

  const tables = [
    {
      tableNumber: "T1",
      seatingCapacity: 2,
      section: "INDOOR" as const,
      shape: "ROUND" as const,
      positionX: 3,
      positionY: 4,
      width: 1.1,
      height: 1.1,
    },
    {
      tableNumber: "T2",
      seatingCapacity: 4,
      section: "INDOOR" as const,
      shape: "RECTANGLE" as const,
      positionX: 6,
      positionY: 4,
      width: 1.4,
      height: 1.2,
    },
    {
      tableNumber: "T3",
      seatingCapacity: 6,
      section: "INDOOR" as const,
      shape: "RECTANGLE" as const,
      positionX: 10,
      positionY: 4,
      width: 1.8,
      height: 1.2,
    },
    {
      tableNumber: "T4",
      seatingCapacity: 8,
      section: "INDOOR" as const,
      shape: "RECTANGLE" as const,
      positionX: 14,
      positionY: 4,
      width: 2.2,
      height: 1.4,
    },
    {
      tableNumber: "O1",
      seatingCapacity: 4,
      section: "OUTDOOR" as const,
      shape: "SQUARE" as const,
      positionX: 3,
      positionY: 9,
      width: 1.3,
      height: 1.3,
    },
    {
      tableNumber: "R1",
      seatingCapacity: 6,
      section: "ROOFTOP" as const,
      tableType: "VIP" as const,
      shape: "OVAL" as const,
      positionX: 18,
      positionY: 8,
      width: 2,
      height: 1.4,
    },
  ];

  for (const table of tables) {
    await prisma.restaurantTable.upsert({
      where: {
        restaurantId_tableNumber: {
          restaurantId: restaurant.id,
          tableNumber: table.tableNumber,
        },
      },
      update: {
        seatingCapacity: table.seatingCapacity,
        section: table.section,
        tableType: table.tableType ?? "REGULAR",
        status: "ACTIVE",
        floorId: floor.id,
        shape: table.shape,
        positionX: table.positionX,
        positionY: table.positionY,
        width: table.width,
        height: table.height,
        rotation: 0,
      },
      create: {
        restaurantId: restaurant.id,
        floorId: floor.id,
        tableNumber: table.tableNumber,
        seatingCapacity: table.seatingCapacity,
        section: table.section,
        tableType: table.tableType ?? "REGULAR",
        status: "ACTIVE",
        shape: table.shape,
        positionX: table.positionX,
        positionY: table.positionY,
        width: table.width,
        height: table.height,
        rotation: 0,
      },
    });
  }

  console.log("\n[seed] Demo data ready");
  console.log("[seed] Restaurant:", restaurant.name, restaurant.id);
  console.log("[seed] Login password for all users:", PASSWORD);
  console.log("[seed] Users:");
  for (const u of users) {
    console.log(`  - ${u.email}`);
  }
  console.log("[seed] Customers:", customer1!.email, customer2!.email);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
