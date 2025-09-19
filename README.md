# SafeGuardians Platform

## 🛡️ Platform Overview

SafeGuardians is a comprehensive subscription-based web platform designed to share blacklisted guest information between hotels, hostels, and short-term accommodation providers. The platform enables properties to identify potential guests who have raised safeguarding issues, committed fraud, or engaged in criminal activity, similar to how motor insurers use databases to identify customers with driving convictions.

## 🎯 Key Features

### 1. **Enhanced Incident Reporting**
- **Safeguarding Issues**: Child protection, vulnerable adult concerns, domestic abuse, harassment
- **Fraud Detection**: Credit card fraud, booking scams, identity theft, payment abuse
- **Criminal Activity**: Theft, assault, drug-related incidents, property damage
- **Risk Assessment**: Low, medium, high, and critical risk levels
- **Evidence Tracking**: CCTV footage, photos, documents, witness statements

### 2. **Comprehensive Guest Information**
- Full guest details (name, email, phone, ID numbers, address)
- Incident location and date tracking
- Police references and court case numbers
- Financial loss calculations for fraud cases
- Actions taken and follow-up requirements

### 3. **Subscription-Based Access**
- **Basic Plan**: Limited to recent reports (last 10)
- **Premium Plan**: Full access to all reports and advanced search
- **Admin Role**: Complete system access and audit logging

### 4. **Advanced Search & Filtering**
- Search by guest name, description, or incident details
- Filter by incident type, risk level, and date ranges
- Real-time statistics and risk assessments
- Role-based access control

## 🏗️ Technical Architecture

### Backend (Python Flask)
- **Framework**: Flask with SQLAlchemy ORM
- **Database**: MySQL with enhanced schema
- **Authentication**: JWT tokens with bcrypt password hashing
- **Security**: Role-based access control, audit logging
- **API**: RESTful endpoints with comprehensive error handling

### Frontend (React.js)
- **Framework**: React with TypeScript
- **Styling**: Modern CSS with glassmorphism effects
- **State Management**: React hooks for local state
- **Routing**: React Router for navigation
- **UI Components**: Responsive design with animations

### Database Schema
```sql
-- Enhanced Users table
users (id, email, password_hash, role, created_at, updated_at)

-- Comprehensive Guest Reports table
guest_reports (
  id, user_id, guest_name, guest_email, guest_phone, guest_id_number, guest_address,
  incident_date, incident_location, incident_type, safeguarding_category, fraud_type,
  criminal_category, risk_level, incident_description, evidence_provided,
  police_reference, court_case_number, financial_loss, currency, status,
  actions_taken, follow_up_required, created_at, updated_at
)

-- Subscription management
subscriptions (id, user_id, plan_type, status, start_date, end_date, created_at, updated_at)

-- Audit trail
audit_logs (id, user_id, action, details, ip_address, user_agent, created_at)
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+
- Git

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file
echo "FLASK_ENV=development
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
SQLALCHEMY_DATABASE_URI=mysql+pymysql://username:password@localhost:3306/safeguardians_db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
AUTO_CREATE_DB=true" > .env

# Run the application
python run.py
```

### Database Setup
```bash
# Connect to MySQL and run schema
mysql -u username -p < db/schema.sql

# Insert sample data
mysql -u username -p safeguardians_db < db/seed.sql
```

### Frontend Setup
```bash
cd frontend/safeguardians-frontend
npm install
npm run dev
```

## 🔐 Security Features

### Authentication & Authorization
- JWT-based authentication with secure token storage
- bcrypt password hashing with salt rounds
- Role-based access control (basic, premium, admin)
- Session management and token expiration

### Data Protection
- All sensitive data encrypted at rest
- Secure API endpoints with authentication required
- Audit logging for all user actions
- GDPR compliance considerations

### Access Control
- Basic users: Limited to recent reports
- Premium users: Full access to all reports
- Admin users: Complete system access and audit logs

## 📊 Business Logic

### Incident Classification
1. **Safeguarding Issues**
   - Child protection concerns
   - Vulnerable adult safety
   - Domestic abuse incidents
   - Harassment and bullying

2. **Fraud Detection**
   - Credit card fraud
   - Booking scams
   - Identity theft
   - Payment method abuse

3. **Criminal Activity**
   - Theft and burglary
   - Assault and violence
   - Drug-related incidents
   - Property damage

### Risk Assessment
- **Low**: Minor incidents, resolved quickly
- **Medium**: Moderate concerns, requires attention
- **High**: Serious incidents, immediate action needed
- **Critical**: Severe safety threats, emergency response

### Subscription Tiers
- **Basic**: Essential reporting and limited access
- **Premium**: Full access to all reports and advanced features
- **Admin**: System management and oversight capabilities

## 🎨 User Interface

### Design Principles
- **Modern Aesthetics**: Glassmorphism effects and gradients
- **Responsive Design**: Works on all device sizes
- **Intuitive Navigation**: Clear information hierarchy
- **Accessibility**: High contrast and readable fonts

### Key Pages
1. **Login/Signup**: Secure authentication with GDPR notice
2. **Dashboard**: Overview with statistics and report listings
3. **Add Report**: Comprehensive incident reporting form
4. **Profile**: User management and subscription details
5. **Appeals**: Mock appeals process for guest disputes

## 📈 Reporting & Analytics

### Dashboard Statistics
- Total incident reports
- High/critical risk incidents
- Follow-up requirements
- Confirmed incidents

### Search Capabilities
- Guest name search
- Incident type filtering
- Risk level filtering
- Date range filtering
- Location-based search

### Export Features
- Report data export
- Audit trail logging
- Compliance reporting

## 🔄 Workflow

### Incident Reporting Process
1. **Detection**: Staff identifies incident
2. **Documentation**: Complete incident report form
3. **Classification**: Assign appropriate categories and risk level
4. **Evidence**: Upload supporting documentation
5. **Submission**: Report added to shared database
6. **Notification**: Other properties alerted to risk

### Follow-up Process
1. **Review**: Management reviews incident details
2. **Action**: Appropriate measures taken
3. **Documentation**: Actions recorded in system
4. **Monitoring**: Track resolution status
5. **Closure**: Incident marked as resolved

## 🧪 Testing & Quality Assurance

### Unit Testing
- Backend API endpoint testing
- Database model validation
- Authentication flow testing
- Error handling verification

### Integration Testing
- Frontend-backend communication
- Database operations
- User workflow testing
- Security validation

### Security Testing
- Password hashing verification
- JWT token validation
- Role-based access testing
- SQL injection prevention

## 📚 Documentation

### Technical Documentation
- API endpoint specifications
- Database schema documentation
- Security implementation details
- Deployment instructions

### User Documentation
- User manual for hotel staff
- Administrator guide
- Troubleshooting guide
- Best practices documentation

## 🚀 Deployment

### Production Considerations
- Environment variable management
- Database connection pooling
- SSL/TLS encryption
- Load balancing setup
- Monitoring and logging

### Scaling Strategy
- Horizontal scaling with multiple instances
- Database read replicas
- CDN for static assets
- Caching strategies

## 🔮 Future Enhancements

### Planned Features
- Mobile application
- Real-time notifications
- Advanced analytics dashboard
- Integration with property management systems
- Machine learning for risk prediction

### Technology Upgrades
- GraphQL API implementation
- Real-time WebSocket connections
- Advanced search algorithms
- Automated risk scoring

## 📞 Support & Contact

### Technical Support
- GitHub Issues for bug reports
- Documentation for common questions
- Email support for enterprise clients

### Business Inquiries
- Partnership opportunities
- Custom implementations
- Training and consultation

## 📄 License

This project is developed for academic purposes as part of a college project. All rights reserved.

---

**SafeGuardians** - Protecting hospitality businesses through shared intelligence and proactive risk management.
