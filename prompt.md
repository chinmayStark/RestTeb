# RestTab — Original Product Prompts

This file archives the three main product prompts used to build RestTab in this project.


---

## Prompt 1 — RestTab Homepage (Public Marketing)

# Project: RestTab – Restaurant Reservation & Seating Management Platform

## 1. Project Overview

The product name is **RestTab**.

RestTab is a modern, multi-restaurant reservation and seating management platform.

It connects customers with restaurants and provides restaurant owners and managers with tools to manage:

- Restaurant reservations.
- Table availability.
- Restaurant floor plans.
- Seating arrangements.
- Walk-in customers.
- Restaurant staff.
- Real-time table management.

The goal is to create a premium, visually appealing, modern website that feels like a professionally designed SaaS product.

For now, focus ONLY on the public homepage and its supporting UI.

Do not implement the restaurant dashboard, reservation backend, floor-plan editor or other complex functionality yet.

However, design the homepage architecture so these features can be integrated later.

## 2. Design Direction

Create a beautiful, premium, modern restaurant-tech landing page.

Design inspiration:
- Linear: Clean layout and typography.
- Stripe: Premium SaaS presentation.
- Resy: Restaurant reservation experience.
- OpenTable: Restaurant discovery and booking experience.
- Modern hospitality brands: Elegant photography and sophisticated colors.

Avoid making the website look like a generic admin dashboard.

Use a combination of:
- Large typography.
- Beautiful restaurant photography.
- Smooth animations.
- Rounded cards.
- Subtle shadows.
- Clean spacing.
- Elegant gradients.
- Modern icons.
- Premium visual hierarchy.

The website should look polished on both desktop and mobile.

## 3. Brand Identity

Brand name: RestTab

Tagline:

"Every Table. Perfectly Managed."

Alternative supporting message:

"Discover restaurants. Reserve effortlessly. Manage smarter."

Brand personality:
- Modern.
- Trustworthy.
- Premium.
- Simple.
- Efficient.
- Hospitality-focused.

Create a simple text-based logo with a distinctive table-inspired icon.

The logo should be usable in:
- Navbar.
- Footer.
- Browser favicon.
- Dashboard sidebar in future implementations.

Suggested color palette:

Primary:
- Deep forest green: #153D32
- Emerald: #287A5A

Secondary:
- Warm cream: #F8F6F0
- Off-white: #FCFBF8

Accent:
- Muted gold: #D6A85F
- Dark charcoal: #222923

Use colors consistently.

Do not overuse gradients or bright colors.

## 4. Homepage Structure

Create the following sections.

### A. Navigation Bar

Create a premium navigation bar.

Left:
- RestTab logo.

Center:
- Home
- Discover Restaurants
- How It Works
- For Restaurants

Right:
- Log In
- Get Started

Requirements:
- Sticky navbar.
- Transparent or subtle background initially.
- Background blur when scrolling.
- Smooth navigation to page sections.
- Responsive mobile navigation.
- Elegant hover effects.

The "Get Started" button should be visually prominent.

### B. Hero Section

This is the most important section.

Create a visually stunning hero section.

Main heading:

"Your Table Is Just a Click Away."

Supporting text:

"Discover exceptional dining experiences, reserve your perfect table, and enjoy seamless hospitality with RestTab."

Primary CTA:
"Explore Restaurants"

Secondary CTA:
"Manage Your Restaurant"

Hero visual:

Use a beautiful, high-quality restaurant interior photograph.

Create an attractive visual composition combining:
- Restaurant photography.
- Floating reservation cards.
- Table availability indicators.
- Small booking confirmation cards.

Example floating UI:

Reservation Confirmed
Tonight · 7:30 PM
4 Guests
Table T12

Another small card:

Live Table Availability
12 Tables Available

These should be illustrative visual elements, not connected to fake backend functionality.

Add subtle floating animations.

The hero should have a premium editorial feel.

### C. Feature Highlights

Heading:

"Dining Made Simple. Management Made Smarter."

Create three feature cards.

1. Effortless Reservations

"Discover restaurants, check available tables, and reserve your dining experience in seconds."

Icon: Calendar / Utensils.

2. Real-Time Table Availability

"See available tables instantly with live updates and seamless reservation synchronization."

Icon: Activity / Clock.

3. Smart Seating Management

"Give restaurants the tools to organize tables, manage seating and maximize occupancy."

Icon: LayoutGrid / Armchair.

Use attractive icons and subtle hover animations.

### D. Discover Restaurants Section

Heading:

"Find Your Next Favorite Table."

Create a restaurant discovery section with beautiful image cards.

Use 4–6 sample restaurants.

Each card should contain:
- Restaurant cover image.
- Restaurant name.
- Cuisine.
- Location.
- Rating.
- Price range.
- Small availability indicator.
- Explore button.

Use realistic sample data.

Important:
- Keep sample data in a separate mock-data file.
- Do not hardcode restaurant cards directly into the JSX.
- Make the cards reusable for future API integration.

Add filters for:
- Cuisine.
- Location.
- Price range.
- Available tables.

For now, these can operate on mock data.

### E. How RestTab Works

Heading:

"Your Next Great Meal Is Three Steps Away."

Create a three-step visual process.

Step 1: Discover

"Explore restaurants and find the perfect place for your occasion."

Step 2: Choose Your Table

"Select your preferred date, time and number of guests."

Step 3: Enjoy Your Experience

"Receive your confirmation and arrive knowing your table is ready."

Use a horizontal timeline or visually connected cards.

### F. For Restaurant Owners Section

This section is extremely important.

RestTab is not only a customer booking platform. It is also a restaurant management product.

Create a premium split-layout section.

Left side:

Heading:

"Your Restaurant. Your Tables. Your Control."

Description:

"Run your restaurant more efficiently with intelligent table management, real-time availability and a visual floor-plan editor."

Feature list:

- Visual restaurant floor-plan designer.
- Drag-and-drop table arrangement.
- Live reservation synchronization.
- Smart table allocation.
- Walk-in management.
- Staff and waiter management.
- Restaurant occupancy monitoring.

CTA:

"Start Managing Your Restaurant"

Right side:

Show an attractive dashboard mockup containing:
- Restaurant floor plan.
- Different table shapes.
- Green available tables.
- Yellow reserved tables.
- Red occupied tables.
- Small reservation overview.

This should be a visual mockup only for now.

Make it look like a real SaaS product screenshot.

### G. Real-Time Management Section

Heading:

"Always in Sync. Always in Control."

Explain how RestTab keeps everyone updated.

Show three connected visual elements:

Customer Booking Page
↓
RestTab Reservation Engine
↓
Restaurant Manager Dashboard

Supporting content:

"When a reservation is made, table availability updates across connected devices. Managers and staff always have the latest seating information."

Visually communicate real-time synchronization through a clean animated illustration.

### H. Final CTA Section

Create a visually strong closing section.

Heading:

"Better Reservations. Better Hospitality."

Supporting text:

"Whether you're looking for your next dining experience or managing a restaurant, RestTab brings everything together."

Buttons:

- Explore Restaurants
- Join as a Restaurant

Use a deep green background with subtle decorative visual elements.

### I. Footer

Include:

Brand:
RestTab

Tagline:
"Every Table. Perfectly Managed."

Sections:

Platform:
- Discover Restaurants
- Reservations
- For Restaurants

Company:
- About
- Contact
- How It Works

Legal:
- Privacy Policy
- Terms & Conditions

Social links:
- Instagram
- LinkedIn
- Facebook

Copyright:
© 2026 RestTab. All rights reserved.

## 5. Visual and Interaction Requirements

Implement:
- Smooth scrolling.
- Subtle section entrance animations.
- Button hover animations.
- Card hover effects.
- Floating hero elements.
- Responsive navigation.
- Mobile-friendly layouts.
- Loading states for images.
- Consistent spacing and typography.

Use Framer Motion if it is already installed; otherwise, add it only if appropriate.

Use Lucide icons.

Avoid:
- Excessive animations.
- Overly bright gradients.
- Too many colors.
- Generic Bootstrap-looking layouts.
- Excessive borders.
- Unnecessary UI elements.
- Overloaded sections.

## 6. Technical Requirements

Before implementing, inspect the existing project.

Follow its:
- Next.js version.
- App Router or Pages Router conventions.
- Existing styling framework.
- Component architecture.
- Package manager.
- Existing dependencies.

Do not replace existing configurations.

Use reusable components.

Suggested component structure:

components/
  landing/
    Navbar.tsx
    Hero.tsx
    FeatureHighlights.tsx
    RestaurantDiscovery.tsx
    HowItWorks.tsx
    RestaurantOwnerSection.tsx
    RealTimeSection.tsx
    FinalCTA.tsx
    Footer.tsx
    RestaurantCard.tsx

data/
  restaurants.ts

Keep the homepage modular and easy to maintain.

Use proper TypeScript types.

Use optimized images with Next.js Image where applicable.

Use local assets or reliable image sources. Do not rely on broken image URLs.

Make sure the website builds successfully.

## 7. Navigation and Future Integration

Prepare navigation destinations for future modules:

- /restaurants
- /restaurants/[restaurantId]
- /login
- /register
- /dashboard
- /dashboard/restaurants

For now, implement only the homepage and any minimal placeholder pages genuinely needed for navigation.

Do not build fake authentication.

The following buttons should have meaningful navigation or placeholder behavior:
- Explore Restaurants → /restaurants
- Manage Your Restaurant → /register
- Log In → /login
- Get Started → /register

## 8. Quality Expectations

The homepage should feel like a real funded SaaS startup product.

Prioritize:
1. Beautiful visual design.
2. Strong typography.
3. Premium restaurant photography.
4. Clear messaging.
5. Responsive design.
6. Consistent branding.
7. Reusable components.
8. Clean implementation.

Do not simply create a collection of basic sections.

Pay special attention to the hero section, restaurant discovery cards and restaurant management showcase.

Before finishing:
- Test desktop responsiveness.
- Test mobile responsiveness.
- Check all navigation links.
- Check image loading.
- Run the production build.
- Fix any TypeScript or linting errors.

Deliver a complete, polished RestTab homepage.

---

## Prompt 2 — Interactive Restaurant Floor Plan Designer (Three.js)

# Feature: Interactive Restaurant Floor Plan Designer (Three.js)

## 1. Objective

Implement an interactive Restaurant Floor Plan Designer for restaurant/hotel managers.

The manager should be able to create and visually design the restaurant's complete layout using a top-down 2D/3D perspective playground.

The playground should allow the manager to:

- Create the restaurant's floor outline.
- Draw the restaurant's boundaries and walls.
- Add physical tables.
- Move tables anywhere inside the restaurant.
- Rotate tables.
- Resize and reposition tables.
- Configure table seating capacity.
- Add different table shapes.
- Add restaurant sections such as Indoor, Outdoor, Rooftop, VIP, etc.
- Delete tables.
- Edit existing tables.
- Save the entire floor plan to PostgreSQL.
- Reload the saved floor plan and continue editing it.

The interface should feel like a lightweight restaurant floor-plan editor or interior layout designer.

Use Three.js for rendering and interaction.

The initial experience should prioritize a top-down 2D editor, with an optional 3D visualization mode.

## 2. First Analyze the Existing Project

Before implementation:

1. Inspect the existing Next.js architecture.
2. Inspect the Prisma schema.
3. Understand the existing Restaurant and RestaurantTable models.
4. Identify how restaurant managers are authenticated.
5. Identify the existing API structure.
6. Check whether Three.js, React Three Fiber, or related libraries are already installed.
7. Follow the existing project conventions.

Do not duplicate existing restaurant or table models.

Extend the existing architecture where possible.

Prepare an implementation plan before making major changes.

## 3. Technology

Use:

- Three.js for rendering.
- React Three Fiber for integrating Three.js with React.
- @react-three/drei for useful Three.js helpers.
- Zustand or the existing state management solution for editor state.
- Prisma ORM.
- PostgreSQL.
- Zod for validation.
- Existing authentication and authorization implementation.

Use a client-side component for the Three.js playground.

Make sure the Three.js components are dynamically imported where necessary to avoid Next.js SSR issues.

## 4. Database Architecture

The floor plan must be stored as structured data in PostgreSQL.

Do not save the entire floor plan as an image or screenshot.

### A. RestaurantFloor

Create a new model called RestaurantFloor.

Fields:

- id: UUID
- restaurantId: UUID
- name: String
- description: String?
- width: Float
- height: Float
- unit: String (METER or PIXEL)
- backgroundColor: String?
- gridSize: Float
- isActive: Boolean
- createdAt: DateTime
- updatedAt: DateTime

Relationships:

- Belongs to Restaurant.
- Has multiple floor plan elements.
- Has multiple restaurant tables through the existing table model or an appropriate relation.

Allow multiple floors for one restaurant in the future.

Examples:
- Ground Floor
- First Floor
- Rooftop
- Outdoor Seating

### B. FloorPlanElement

Create a model to store individual visual elements.

Fields:

- id: UUID
- floorId: UUID
- elementType: Enum
- label: String?
- x: Float
- y: Float
- width: Float
- height: Float
- rotation: Float
- properties: Json?
- createdAt: DateTime
- updatedAt: DateTime

Element types:

- WALL
- DOOR
- WINDOW
- ENTRANCE
- EXIT
- DECORATION
- AREA
- OBSTACLE

The properties JSON can contain additional visual information such as wall thickness, color, door direction, etc.

### C. RestaurantTable Changes

Extend the existing RestaurantTable model.

Add:

- floorId: UUID
- positionX: Float
- positionY: Float
- width: Float
- height: Float
- rotation: Float
- shape: Enum (SQUARE, RECTANGLE, ROUND, OVAL)
- section: String?

Important:

The physical table and its visual representation must refer to the same database record.

Do not create a separate physical table record just for the playground.

When a manager creates a table from the playground:
1. Create a RestaurantTable record.
2. Store its position and dimensions.
3. Associate it with the selected floor.

When a manager deletes a table:
1. Check whether it has future confirmed reservations or active seating sessions.
2. Prevent deletion if deleting it would invalidate an existing booking.
3. Allow the manager to deactivate it or move it to maintenance instead.
4. Delete only when it is safe to do so.

Use database migrations to implement these changes.

## 5. Floor Plan Playground UI

Create a dedicated route:

/dashboard/restaurants/[restaurantId]/floor-plan

The page should have three major sections.

### A. Top Toolbar

Include:

- Save
- Undo
- Redo
- Zoom In
- Zoom Out
- Reset View
- Grid Toggle
- Snap to Grid
- 2D / 3D Toggle
- Delete Selected
- Preview Mode

### B. Left Sidebar – Elements Library

Provide draggable elements.

Restaurant structure:
- Wall
- Door
- Window
- Entrance
- Exit
- Section/Area
- Divider

Tables:
- Square table
- Rectangle table
- Round table
- Oval table

Additional elements:
- Counter
- Bar
- Reception
- Decorative objects
- Custom obstacle

The manager should be able to drag elements from the sidebar and place them on the canvas.

### C. Main Canvas – Playground

Create an interactive top-view restaurant layout.

Requirements:

- Render the restaurant outline.
- Render walls and boundaries.
- Render tables.
- Render doors and entrances.
- Render sections.
- Display a grid.
- Support zooming and panning.
- Support selecting elements.
- Support dragging elements.
- Support rotating elements.
- Support resizing elements.
- Support deleting elements.
- Support snapping to grid.
- Prevent accidental movement when clicking without dragging.
- Show selection indicators and resize handles.

The playground should support large restaurant layouts.

Use a camera that starts in an orthographic top-down position.

The default experience must be 2D-like and easy to use.

## 6. Table Creation and Editing

When a manager adds a table, open a configuration panel or modal.

Fields:

- Table number
- Seating capacity
- Table shape
- Width
- Height
- Section
- Table type
- Position X
- Position Y
- Rotation

Table shapes should visually reflect their actual configuration.

Examples:

- Round table: circular geometry.
- Square table: square geometry.
- Rectangle table: rectangular geometry.
- Oval table: oval geometry.

Display the table number inside the table.

Display seating capacity using a small visual indicator.

Example:

T1
4 Seats

For round tables, display seats around the circular table.

For rectangular tables, display seats along the edges.

Allow the manager to change seating capacity and shape from the properties panel.

Make sure visual dimensions and physical table data remain synchronized.

## 7. Restaurant Boundary Creation

The manager should be able to create the restaurant outline.

Provide two options:

### Option 1: Rectangle Boundary

The manager specifies:
- Width
- Height

Generate a rectangular restaurant outline.

### Option 2: Custom Boundary

Allow the manager to draw a custom polygon by clicking points on the canvas.

Support:
- Adding boundary points.
- Moving boundary points.
- Closing the polygon.
- Editing existing boundaries.

Store the boundary as structured coordinates in the database.

The floor plan should not require a perfectly rectangular restaurant.

Support irregular restaurant shapes.

## 8. Sections and Areas

Allow managers to define sections.

Examples:
- Indoor
- Outdoor
- Rooftop
- VIP
- Family Area
- Smoking Area (if applicable)

Each section should have:
- Name
- Color
- Boundary coordinates
- Optional description

Tables should be assignable to sections.

Use subtle transparent section colors so that tables and other elements remain visible.

## 9. Interaction Requirements

Implement the following interactions:

1. Click a table to select it.
2. Drag a table to reposition it.
3. Rotate a selected table.
4. Resize a selected table.
5. Double-click a table to open its properties.
6. Right-click an element to open a context menu.
7. Press Delete to remove the selected element.
8. Use Ctrl+Z to undo.
9. Use Ctrl+Y or Ctrl+Shift+Z to redo.
10. Use mouse wheel to zoom.
11. Hold Space and drag to pan the canvas.
12. Snap objects to the grid when enabled.
13. Select multiple tables using Shift + click or selection rectangle.
14. Duplicate an existing table.

Make interactions smooth and predictable.

Prevent the canvas from accidentally moving elements when users are selecting or editing properties.

## 10. Real-Time Table Availability Integration

Integrate the floor plan with the existing reservation and Socket.IO system.

The floor plan must display the actual table availability.

Use these visual states:

- Green: Available
- Yellow: Reserved
- Red: Occupied
- Grey: Maintenance / Inactive

Important distinction:

A table reserved for 7 PM should not be displayed as unavailable for the entire day.

Availability must depend on the selected date and time.

Add a date and time selector above the playground.

When the manager changes the selected date/time:

1. Fetch availability from the backend.
2. Update the table colors.
3. Show the reservation details when selecting a table.
4. Display the expected release time for occupied tables.

Integrate the existing Socket.IO connection.

Subscribe to the restaurant-specific room.

Listen for:

- table:availability_changed
- table:occupied
- table:released
- table:assigned
- reservation:created
- reservation:cancelled
- reservation:updated

Update the floor plan without requiring a full page refresh.

When an event is received:
- Identify the affected table.
- Update its visual state.
- Update its availability information.
- Do not overwrite unsaved layout changes with incoming reservation events.

Reservation events must update table status only. Layout changes must be saved through the floor-plan APIs.

## 11. Save and Load Functionality

The manager should be able to save the entire floor plan.

Implement:

- Save Floor Plan.
- Auto-save or save confirmation.
- Unsaved changes indicator.
- Reload saved floor plan.
- Cancel unsaved changes.
- Undo and redo.
- Loading state.
- Error handling.

When saving:
1. Validate all elements.
2. Validate table associations.
3. Validate dimensions and coordinates.
4. Send layout changes to the backend.
5. Persist them in PostgreSQL using transactions.
6. Return the updated floor plan.

Do not save the entire canvas as an image.

Use structured JSON/relational data.

Implement optimistic UI updates, but revert or show an error if saving fails.

Prevent simultaneous layout edits from silently overwriting each other. Consider a version number or optimistic concurrency control.

## 12. API Design

Follow the existing project API conventions.

Suggested endpoints:

### Floors

POST /api/restaurants/:restaurantId/floors

GET /api/restaurants/:restaurantId/floors

GET /api/floors/:floorId

PUT /api/floors/:floorId

DELETE /api/floors/:floorId

### Floor Plan

GET /api/floors/:floorId/layout

PUT /api/floors/:floorId/layout

### Tables

POST /api/floors/:floorId/tables

PUT /api/tables/:tableId/position

PUT /api/tables/:tableId

DELETE /api/tables/:tableId

### Elements

POST /api/floors/:floorId/elements

PUT /api/elements/:elementId

DELETE /api/elements/:elementId

### Availability

GET /api/floors/:floorId/availability

Query parameters:

- date
- startAt
- endAt

Return table details with their availability states.

All APIs must enforce restaurant-level permissions.

Only authorized managers and owners can modify floor plans.

Waiters can view the floor plan and perform permitted seating operations.

Customers should never be able to modify floor plans.

## 13. 3D Mode

Implement an optional 3D visualization mode.

The 3D mode should display:

- Floor surface.
- Walls with height.
- Tables with realistic dimensions.
- Chairs around tables.
- Doors and windows.
- Restaurant sections.

Use:
- Orthographic camera for top view.
- Perspective camera for 3D exploration.
- Basic lighting and shadows.
- Simple materials.

The default editor should remain top-down and easy to use.

3D mode is primarily for visualizing the restaurant layout, not a replacement for the functional 2D editor.

Do not spend excessive time on realistic rendering.

## 14. Performance

- Avoid unnecessary Three.js object recreation.
- Use memoization where appropriate.
- Use efficient event handlers.
- Avoid excessive React state updates during dragging.
- Keep drag interactions smooth.
- Support layouts with at least 100 tables and multiple elements.
- Dispose of Three.js geometries and materials when removing objects.
- Use stable IDs for all floor plan objects.

## 15. Testing

Test:

1. Create a floor.
2. Add restaurant boundary.
3. Add tables of different shapes.
4. Move and rotate tables.
5. Resize tables.
6. Delete tables.
7. Save and reload layout.
8. Edit an existing layout.
9. Add multiple floors.
10. Assign tables to sections.
11. Display live availability.
12. Receive Socket.IO availability updates.
13. Ensure layout changes are not overwritten by socket events.
14. Prevent deletion of tables with future reservations.
15. Prevent unauthorized floor-plan modifications.
16. Handle concurrent layout updates.

## 16. Expected Deliverable

A functional restaurant floor plan designer with:

- Interactive top-down playground.
- Custom restaurant boundary drawing.
- Draggable tables.
- Multiple table shapes.
- Table resizing and rotation.
- Table seating configuration.
- Walls, doors, entrances and sections.
- Persistent database storage.
- Save and reload support.
- Undo and redo.
- Live reservation availability.
- Socket.IO synchronization.
- Optional 3D visualization.

Prioritize a polished and intuitive 2D editor first.

The floor plan must be connected to the actual RestaurantTable records and reservation system. It must not be a standalone visual mockup with hardcoded tables.

Implement the feature incrementally, following the existing project architecture. Do not unnecessarily rewrite existing modules.

---

## Prompt 3 — Complete Functionality Audit, Bug Fixing & UX Improvements

## Critical Requirement: Complete Functionality Audit, Bug Fixing & UX Improvements

Many parts of the current RestTab application are not working correctly. Several pages, buttons, forms, API calls, navigation flows, and dashboard features are either incomplete or returning Internal Server Errors (500). Before considering the implementation complete, perform a comprehensive application-wide audit and fix these issues.

### 1. Complete Application Audit

Inspect the entire existing application, including:

- All public pages and landing pages.
- Customer dashboard.
- Restaurant Manager dashboard.
- Hotel Manager dashboard.
- Restaurant and hotel management pages.
- Floor Plan Designer.
- Table management and seating.
- Reservation creation, modification, cancellation, and management.
- Waitlist and walk-in functionality.
- Authentication, registration, and role-based navigation.
- All API routes, server actions, database queries, and Socket.IO integrations.

Identify:
- Features that are completely broken.
- Features that are partially implemented.
- Buttons and actions that do nothing.
- Forms that fail to submit or save data.
- API requests returning 400, 401, 403, 404, or 500 errors.
- Incorrect database queries or Prisma relation issues.
- Missing validations.
- Incorrect redirects and navigation.
- Runtime errors and browser console errors.
- Components displaying incorrect, stale, or inconsistent data.

Do not assume a feature works simply because its UI is visible.

### 2. Fix All Internal Server Errors

Investigate every Internal Server Error (500) systematically.

For each failing API or server operation:

1. Identify the exact request and reproduce the issue.
2. Inspect the server-side logs and stack trace.
3. Identify the actual root cause.
4. Fix the underlying issue instead of hiding the error.
5. Verify the database query, Prisma relations, input validation, and business logic.
6. Test the endpoint again with valid and invalid inputs.

Pay particular attention to:

- Prisma schema and migration inconsistencies.
- Missing database records and nullable fields.
- Incorrect relation names or query structures.
- Invalid date/time conversions and timezone handling.
- Missing environment variables.
- Incorrect authentication/session handling.
- Incorrect role and permission checks.
- Unhandled exceptions in API routes.
- Incorrect request and response formats.
- Server/client component boundary issues.
- Incorrect Socket.IO connection or event handling.

Never solve a 500 error by returning hardcoded success responses or suppressing exceptions.

### 3. Make Every UI Action Functional

Go through every page and verify all interactive elements.

Examples:
- Every button must perform its intended action.
- Every form must validate, submit, and display the result.
- Every dropdown must load and select the correct values.
- Every search field must actually filter or search.
- Every filter must update the displayed records.
- Every modal must open, close, and save correctly.
- Every table action must perform the corresponding operation.
- Every navigation link must lead to the correct page.
- Every date and time selector must work correctly.
- Every dashboard statistic must use the appropriate data source.

Remove misleading actions that appear functional but do nothing.

If a feature is not implemented yet, either implement it properly or clearly mark it as unavailable. Do not present fake functionality as completed.

### 4. Improve Overall User Experience (UX)

Make RestTab intuitive and easy to use for customers, restaurant managers, hotel managers, and staff.

Implement the following consistently:

**Loading states**
- Display skeleton loaders or appropriate loading indicators while fetching data.
- Prevent duplicate form submissions.
- Disable action buttons while an operation is in progress.
- Avoid showing empty screens while data is loading.

**Error handling**
- Replace raw Internal Server Error messages with understandable user-facing messages.
- Display meaningful validation errors near the relevant fields.
- Provide retry options when appropriate.
- Preserve user-entered form data when a request fails.
- Handle expired sessions and unauthorized access gracefully.
- Never expose stack traces, SQL errors, or sensitive server information to users.

**Success feedback**
- Display success notifications after creating, updating, deleting, confirming, or cancelling records.
- Use consistent toast notifications or confirmation dialogs.
- Update the relevant UI after successful operations without requiring unnecessary page reloads.

**Empty states**
- Provide useful empty states when there are no reservations, tables, restaurants, notifications, or waitlist entries.
- Include an appropriate next action, such as "Create Reservation" or "Add Table".

**Forms**
- Add proper client-side and server-side validation.
- Clearly indicate required fields.
- Validate email addresses, phone numbers, guest counts, dates, and time slots.
- Prevent booking in the past.
- Prevent invalid guest counts and unavailable time slots.
- Display field-level validation messages.
- Maintain entered values if submission fails.

**Responsive design**
- Verify every page on desktop, tablet, and mobile.
- Fix overflowing tables, broken layouts, overlapping modals, and inaccessible navigation.
- Make the dashboards usable on smaller screens.
- Ensure important actions remain accessible on mobile.

**Accessibility**
- Use appropriate labels and accessible form controls.
- Ensure keyboard navigation works.
- Provide visible focus states.
- Maintain sufficient color contrast.
- Do not communicate reservation or table status using color alone.

### 5. Verify Complete Business Workflows

Do not test pages only in isolation. Test complete end-to-end workflows.

**Customer workflow**
1. Register or log in.
2. Discover restaurants.
3. View restaurant details.
4. Select date, time, and guest count.
5. Check table availability.
6. Create a reservation.
7. View the reservation in My Reservations.
8. Modify or cancel the reservation where supported.
9. Verify that availability updates correctly.

**Restaurant Manager workflow**
1. Log in as a restaurant manager.
2. View dashboard statistics.
3. Update restaurant details.
4. Create and manage tables.
5. Create and edit a floor plan.
6. View reservations.
7. Confirm or cancel reservations.
8. Assign tables.
9. Seat customers and release tables.
10. Manage walk-ins and waitlists.
11. Verify that live table availability is updated.

**Hotel Manager workflow**
1. Log in as a hotel manager.
2. View the hotel dashboard.
3. Create or manage restaurant outlets.
4. View outlet-wise reservations.
5. Manage authorized outlets.
6. Review occupancy and reservation statistics.
7. Verify that outlet data is isolated correctly.

### 6. Backend, Database & API Reliability

- Ensure all API endpoints have consistent request and response structures.
- Use appropriate HTTP status codes.
- Validate incoming data on the server.
- Handle missing records and invalid identifiers gracefully.
- Use database transactions for operations involving multiple related records.
- Prevent duplicate reservations and table double-booking.
- Ensure users can only access records they are authorized to view or modify.
- Avoid unnecessary database queries and N+1 query problems.
- Verify that Prisma queries match the actual schema.
- Ensure Socket.IO events are emitted only after successful database operations.
- Refetch authoritative data after reconnecting to Socket.IO.

### 7. Testing & Verification

Create or update tests for critical application workflows.

At minimum, verify:
- Authentication and role-based access.
- Restaurant and hotel data retrieval.
- Restaurant and table creation.
- Floor plan saving and loading.
- Availability calculation.
- Reservation creation and cancellation.
- Concurrent reservation attempts.
- Table assignment and seating.
- Walk-in creation.
- Waitlist operations.
- API validation and error handling.

After making changes:

1. Run the project's linting and type-check commands if configured.
2. Run relevant automated tests.
3. Run Prisma validation and ensure migrations are consistent.
4. Run the production build.
5. Fix any errors introduced by your changes.
6. Re-test the critical workflows.

### 8. Important Implementation Rules

- First inspect the existing codebase and understand the current architecture.
- Do not unnecessarily rewrite working modules.
- Do not introduce duplicate API endpoints, services, components, or database models.
- Follow the existing Next.js, Prisma, PostgreSQL, and Socket.IO conventions.
- Keep business logic out of UI components.
- Reuse shared components and services.
- Keep mock data separate from actual API/database functionality.
- Never use mock data to hide a broken production API.
- Do not silently ignore errors.
- Do not claim a feature is fixed unless you have verified it.

### 9. Final Completion Report

Once the audit and fixes are complete, provide a report containing:

1. All major issues identified.
2. Root causes of the Internal Server Errors.
3. Files and modules modified.
4. Features that were previously broken and are now working.
5. UX improvements implemented.
6. APIs and workflows tested.
7. Any remaining known issues.
8. Any features that still require backend or infrastructure work.

**Priority:** Application stability and functional correctness first, followed by UX improvements and visual polish.

The goal is to make RestTab a genuinely usable, stable, and intuitive application—not just a collection of attractive dashboard screens.

also for the restaurant registration show the name s restaurant registration.
