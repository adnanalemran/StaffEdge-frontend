# Sign Up Form API Integration

## Form Data Structure

The SignUp form now collects and sends data in the exact format your API expects:

```json
{
  "email": "user@gmail.com",
  "password": "password123", 
  "name": "Test User",
  "photoURL": "https://example.com/photo.jpg",
  "gender": "Male"
}
```

## Form Fields

### Required Fields
- **Name**: Full name of the user
- **Email**: User's email address
- **Password**: User's password

### Optional Fields
- **Gender**: Dropdown with options (Male, Female, Other)
- **Photo URL**: URL to user's profile photo

## API Integration

The form makes a POST request to `/user/register` with the form data and expects a response similar to the login API:

```json
{
  "statusCode": 200,
  "message": "User created successfully",
  "data": {
    "id": 5,
    "email": "user@gmail.com",
    "name": "Test User",
    "photoURL": "https://example.com/photo.jpg",
    "gender": "Male",
    "bio": null,
    "role": 0,
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

## Features

### Form Validation
- Required fields are marked with asterisks
- Email validation
- Terms and conditions checkbox is required
- Form shows loading state during submission

### User Experience
- Success/error toast notifications
- Loading states with disabled submit button
- Password visibility toggle
- Responsive design

### After Successful Registration
1. User data is automatically logged in
2. JWT token is stored in localStorage
3. User is redirected to dashboard
4. Success notification is shown

## Usage Example

```tsx
// The SignUpForm component is already integrated and ready to use
import SignUpForm from './components/auth/SignUpForm';

function SignUpPage() {
  return (
    <div>
      <SignUpForm />
    </div>
  );
}
```

## Error Handling

The form handles various error scenarios:
- Network connection issues
- Validation errors from the backend
- Duplicate email addresses
- Server errors

All errors are displayed via toast notifications for better user experience.

## Form State Management

The form uses controlled components with React state:

```tsx
const [formData, setFormData] = useState({
  email: "",
  password: "",
  name: "",
  photoURL: "",
  gender: ""
});
```

Each input field is connected to the form state and updates in real-time as the user types.
