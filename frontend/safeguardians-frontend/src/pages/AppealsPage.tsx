import { useState } from 'react'

export default function AppealsPage() {
  const [guestName, setGuestName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="glass-card">
          <h1 className="page-title">Appeals Form</h1>
          <p className="page-subtitle">
            Submit an appeal if you believe you have been incorrectly listed in our system
          </p>
          
          <div className="form-section">
            <div className="info-notice">
              <p>
                <strong>📋 Academic Mock:</strong> This is a non-functional academic prototype. 
                No data will be sent or processed. This form is for demonstration purposes only.
              </p>
            </div>
            
            {!submitted ? (
              <form onSubmit={submit} className="form-container">
                <div className="form-group">
                  <label htmlFor="guestName">Guest Name *</label>
                  <input
                    type="text"
                    id="guestName"
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    required
                    className="form-input"
                    placeholder="Enter your full name"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="contact">Contact Email *</label>
                  <input
                    type="email"
                    id="contact"
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    required
                    className="form-input"
                    placeholder="Enter your email address"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="message">Appeal Message *</label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    required
                    className="form-input"
                    rows={5}
                    placeholder="Please explain why you believe you should not be listed in our system..."
                  />
                </div>
                
                <div className="form-actions">
                  <button className="btn btn-primary" type="submit">
                    Submit Appeal
                  </button>
                </div>
              </form>
            ) : (
              <div className="success-message animate-fade">
                <div className="success-icon">✅</div>
                <h3>Appeal Submitted Successfully</h3>
                <p>Your appeal has been recorded (mock). No data was sent as this is an academic prototype.</p>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setSubmitted(false)}
                >
                  Submit Another Appeal
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


