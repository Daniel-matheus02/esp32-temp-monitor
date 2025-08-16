# Panel Guard - Temperature Monitoring System

Create a professional temperature monitoring dashboard that simulates ESP32 sensor communication for real-time temperature tracking with historical data analysis and alert capabilities.

**Experience Qualities**: 
1. **Professional** - Industrial-grade interface that conveys reliability and precision for monitoring critical temperature data
2. **Responsive** - Immediate visual feedback for temperature changes and alert conditions with smooth real-time updates
3. **Intuitive** - Clear data visualization and straightforward navigation that technical and non-technical users can understand

**Complexity Level**: Light Application (multiple features with basic state)
- Real-time temperature monitoring with simulated sensor data, historical charting with interactive filters, PDF report generation, and configurable alert system

## Essential Features

### Real-Time Temperature Display
- **Functionality**: Display current temperature readings from multiple sensors with live updates
- **Purpose**: Provide immediate visibility into current system conditions
- **Trigger**: Automatic polling of sensor data every 2 seconds
- **Progression**: Data received → Temperature updated → Visual indicators refresh → Alert check performed
- **Success criteria**: Temperature values update smoothly without lag, visual changes are immediately apparent

### Historical Chart with Filtering
- **Functionality**: Interactive line charts showing temperature trends with date/time range filtering
- **Purpose**: Enable analysis of temperature patterns and identification of concerning trends
- **Trigger**: User navigates to chart view or adjusts filter parameters
- **Progression**: Chart loads → User sets date/time filters → Data filtered → Chart re-renders → Insights visible
- **Success criteria**: Charts load quickly, filters work smoothly, data is accurately represented

### PDF Report Generation
- **Functionality**: Generate downloadable PDF reports for selected time periods
- **Purpose**: Provide documentation for compliance, analysis, or record-keeping
- **Trigger**: User clicks "Generate Report" button after setting time range
- **Progression**: User selects date range → Clicks generate → PDF created with chart and data table → Download initiated
- **Success criteria**: PDF contains accurate data, charts, and is properly formatted

### Temperature Alert System
- **Functionality**: Real-time notifications when temperature exceeds configurable thresholds
- **Purpose**: Immediate awareness of critical temperature conditions requiring attention
- **Trigger**: Temperature reading exceeds defined limit (default 60°C)
- **Progression**: Temperature checked → Threshold exceeded → Alert notification shown → User acknowledges
- **Success criteria**: Alerts appear immediately when threshold crossed, are visually prominent, and easily dismissible

### Navigation & Settings
- **Functionality**: Mobile-friendly navigation with configurable alert thresholds
- **Purpose**: Easy access to all features and customization of monitoring parameters
- **Trigger**: User taps menu icon or settings button
- **Progression**: Menu opened → User selects option → Feature activated → Content displayed
- **Success criteria**: Navigation works on all screen sizes, settings persist between sessions

## Edge Case Handling

- **Connection Loss**: Show connection status indicator and retry mechanism for sensor communication
- **No Data Available**: Display empty state with helpful message when no historical data exists
- **Invalid Date Ranges**: Prevent selection of future dates or invalid date combinations in filters
- **Large Dataset Loading**: Show loading indicators and implement data pagination for performance
- **Multiple Simultaneous Alerts**: Queue and display multiple temperature alerts without overwhelming interface
- **PDF Generation Errors**: Show error message and fallback options if report generation fails

## Design Direction

The interface should feel like professional industrial monitoring software - clean, data-focused, and trustworthy with subtle modern touches that make it approachable without sacrificing the serious, technical aesthetic expected in temperature monitoring applications.

## Color Selection

Complementary (opposite colors) - Using cool cyan for data visualization paired with warm accent colors to create visual hierarchy while maintaining the technical, monitoring system aesthetic.

- **Primary Color**: Deep charcoal (oklch(0.25 0 0)) - Conveys professionalism and technical precision
- **Secondary Colors**: Dark gray backgrounds (oklch(0.15 0 0)) for chart areas, light gray (oklch(0.95 0 0)) for cards
- **Accent Color**: Bright cyan (oklch(0.7 0.15 200)) - High visibility for temperature lines and active states
- **Foreground/Background Pairings**: 
  - Background (Deep charcoal): White text (oklch(0.98 0 0)) - Ratio 12.1:1 ✓
  - Card (Light gray): Dark text (oklch(0.2 0 0)) - Ratio 15.8:1 ✓
  - Primary (Deep charcoal): White text (oklch(0.98 0 0)) - Ratio 12.1:1 ✓
  - Accent (Bright cyan): Dark text (oklch(0.2 0 0)) - Ratio 8.2:1 ✓

## Font Selection

Typography should convey technical precision and data clarity - using Inter for its excellent readability at various sizes and modern, clean appearance that works well with data visualization.

- **Typographic Hierarchy**: 
  - H1 (App Title): Inter Bold/28px/tight letter spacing for strong brand presence
  - H2 (Sensor Labels): Inter Semibold/20px/normal spacing for clear section identification  
  - Temperature Display: Inter Bold/32px/wide spacing for high visibility current readings
  - Chart Labels: Inter Medium/14px/normal spacing for clear data point identification
  - Body Text: Inter Regular/16px/relaxed line height for comfortable reading

## Animations

Subtle, functional animations that reinforce the professional monitoring context - smooth transitions for data updates and gentle micro-interactions that provide feedback without being distracting in a critical monitoring environment.

- **Purposeful Meaning**: Smooth temperature value transitions suggest continuous monitoring, gentle hover states provide feedback, alert animations draw attention to critical conditions
- **Hierarchy of Movement**: Temperature alerts get priority animation attention, followed by data updates, then general UI interactions

## Component Selection

- **Components**: 
  - Cards for sensor displays with subtle shadows and rounded corners
  - Button (primary for actions, secondary for filters) with clear visual hierarchy
  - Select dropdowns for date/time filtering with consistent styling
  - Alert dialogs for temperature threshold notifications with prominent styling
  - Navigation menu using Sheet component for mobile-friendly access
  - Charts using Recharts library for professional data visualization

- **Customizations**: 
  - Custom temperature gauge component for large numeric display
  - Specialized chart tooltips showing precise temperature and timestamp data
  - Custom alert notification component with temperature-specific messaging

- **States**: 
  - Buttons show clear hover, active, and disabled states with subtle transitions
  - Input fields have focused states with cyan accent borders
  - Temperature displays change color based on alert thresholds (normal, warning, critical)
  - Connection status indicators show online/offline states

- **Icon Selection**: 
  - Thermometer icon for temperature sensors and branding
  - Menu (List) icon for navigation toggle
  - User icon for settings/profile access
  - Download icon for PDF report generation
  - Bell icon for alert notifications

- **Spacing**: 
  - Consistent 16px base spacing unit throughout interface
  - 24px gaps between major sections
  - 8px internal component padding
  - 32px margins around main content areas

- **Mobile**: 
  - Mobile-first responsive design with collapsible navigation
  - Touch-friendly button sizes (minimum 44px tap targets)
  - Horizontal scrolling charts on mobile devices
  - Stacked sensor cards on smaller screens with full-width charts