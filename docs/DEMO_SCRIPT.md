# Demo Script for Warm Transfer LiveKit LLM System

## Overview

This demo script provides a step-by-step guide to demonstrate the Warm Transfer LiveKit LLM system functionality. The script showcases the complete flow from caller initiation through warm transfer to resolution.

## Demo Setup

### Prerequisites
- System running with all components (backend, frontend, LiveKit)
- At least 2 agent accounts configured
- Test caller account
- Demo environment with sample data

### Participants
- **Demo Facilitator**: Person running the demo
- **Agent 1**: Primary agent (e.g., "Alice")
- **Agent 2**: Transfer target agent (e.g., "Bob")
- **Caller**: Test caller (e.g., "John")

### Environment Setup
```bash
# Start all services
./scripts/start_local.sh

# Verify all services are running
curl http://localhost:8000/health
curl http://localhost:3000
```

## Demo Script

### Scene 1: Introduction (2 minutes)

**Facilitator**: "Welcome to the Warm Transfer LiveKit LLM System demo. Today, we'll demonstrate how our system enables seamless warm transfers between agents while preserving context and maintaining caller experience."

**Key Points to Highlight:**
- Real-time video/audio communication
- AI-powered call summarization
- Seamless transfer workflow
- Context preservation between agents

### Scene 2: System Overview (3 minutes)

**Facilitator**: "Let me show you the system architecture and key components."

**Show:**
1. **System Diagram**: Display architecture overview
2. **Component Stack**: Explain each component's role
3. **User Interfaces**: Show agent and caller interfaces

**Talking Points:**
- "Our system uses LiveKit for WebRTC communication"
- "FastAPI backend handles all business logic"
- "Next.js frontend provides modern user interfaces"
- "LLM integration powers intelligent call summarization"

### Scene 3: Caller Initiation (5 minutes)

**Facilitator**: "Let's start with a caller initiating a call."

**Steps:**
1. **Open Caller Interface**: Navigate to caller page
   ```bash
   # Open browser to caller interface
   http://localhost:3000/caller?room=demo-room-001&name=John%20Doe
   ```

2. **Show Caller UI**: Explain the caller interface
   - Simple, clean interface
   - Connection status indicators
   - Basic call controls

3. **Caller Joins Call**: Demonstrate caller joining
   - Show connection process
   - Display waiting state
   - Explain agent notification system

**Demo Script:**
```
Facilitator: "Here we have John Doe, our test caller, joining the system.
             He's experiencing an issue with his account and needs help.
             Notice how the system shows he's waiting for an agent."
```

### Scene 4: Agent Accepts Call (5 minutes)

**Facilitator**: "Now let's see how Agent Alice accepts the call."

**Steps:**
1. **Open Agent Interface**: Navigate to agent workspace
   ```bash
   # Open browser to agent interface
   http://localhost:3000/agent/alice
   ```

2. **Show Agent Dashboard**: Explain agent workspace
   - Available calls list
   - Agent status indicators
   - Call controls panel

3. **Agent Accepts Call**: Demonstrate call acceptance
   - Show incoming call notification
   - Agent clicks "Accept Call"
   - Call connection established

**Demo Script:**
```
Facilitator: "Agent Alice sees John's call coming in. She can see the caller's
             name and that he's waiting. She accepts the call, and now they're
             connected in a video conference."
```

### Scene 5: Initial Conversation (5 minutes)

**Facilitator**: "Let's simulate a conversation between John and Alice."

**Sample Conversation:**
```
John: "Hi Alice, I'm having trouble accessing my online account. 
       I've tried resetting my password, but I'm not receiving the reset email."

Alice: "I understand how frustrating that can be, John. Let me help you 
        with that. Can you tell me what email address you're using for 
        your account?"

John: "I'm using john.doe@email.com. I've checked my spam folder too, 
       but nothing's there."

Alice: "Thank you for that information. Let me check your account status 
        and see what might be happening with the password reset process."
```

**Key Points to Highlight:**
- Real-time video/audio quality
- Agent interface features
- Call recording indicators
- Conversation tracking

### Scene 6: Transfer Decision (3 minutes)

**Facilitator**: "Alice realizes this issue requires technical support expertise. Let's see how she initiates a warm transfer."

**Steps:**
1. **Agent Identifies Need**: Alice determines transfer is needed
2. **Clicks Transfer Button**: Shows transfer modal
3. **Selects Target Agent**: Chooses Bob from available agents
4. **Sets Transfer Reason**: "Technical support required"
5. **Enables Call Summary**: AI will generate summary

**Demo Script:**
```
Facilitator: "Alice recognizes that John's issue requires technical expertise
             that she doesn't have. She clicks the 'Transfer' button, which opens
             this transfer modal. She selects Bob, who's our technical support
             specialist, and sets the transfer reason. She also enables the AI
             call summary to provide Bob with context."
```

### Scene 7: AI Summary Generation (4 minutes)

**Facilitator**: "Watch how our AI system generates an intelligent call summary."

**Steps:**
1. **System Analyzes Conversation**: Show LLM processing
2. **Generates Summary**: Display AI-generated summary
3. **Review Summary**: Alice reviews and edits if needed
4. **Finalize Transfer**: Confirms transfer with summary

**Sample AI Summary:**
```
Call Summary:
- Caller: John Doe (john.doe@email.com)
- Issue: Cannot access online account, password reset not working
- Details: Tried password reset, no email received (checked spam folder)
- Sentiment: Frustrated but polite
- Urgency: High (needs account access for payment)
- Recommended Action: Technical support investigation
```

**Demo Script:**
```
Facilitator: "Our AI system has analyzed the conversation and generated this
             comprehensive summary. It captures the key issue, caller sentiment,
             urgency level, and recommended action. Alice can review this and
             make any necessary edits before proceeding with the transfer."
```

### Scene 8: Transfer Initiation (4 minutes)

**Facilitator**: "Now Alice initiates the transfer to Bob."

**Steps:**
1. **System Creates Transfer Room**: Show backend processing
2. **Notifies Target Agent**: Bob receives transfer notification
3. **Bob Reviews Context**: Bob sees transfer request with summary
4. **Bob Accepts Transfer**: Bob confirms he can handle the case

**Demo Script:**
```
Facilitator: "Alice confirms the transfer, and our system creates a secure
             transfer room. Bob receives a notification on his dashboard with
             all the context Alice provided, including the AI summary. Bob
             reviews the information and accepts the transfer."
```

### Scene 9: Agent Handoff (3 minutes)

**Facilitator**: "Let's watch the warm transfer handoff between Alice and Bob."

**Steps:**
1. **Alice Joins Transfer Room**: Alice leaves main call, joins transfer room
2. **Bob Joins Transfer Room**: Bob joins transfer room
3. **Agents Discuss Case**: Quick handoff conversation
4. **Prepare for Caller Transfer**: Agents ready to bring in caller

**Sample Handoff Conversation:**
```
Alice: "Hi Bob, I have John Doe who needs help with account access. 
        He's not receiving password reset emails at john.doe@email.com.
        He's checked his spam folder and is quite frustrated as he needs
        to make a payment."

Bob: "Thanks Alice. I've seen this issue before. It's usually related to
      email verification status or account flags. I can help him resolve this.
      I'll take it from here."

Alice: "Perfect. I'll transfer him to you now. Good luck!"
```

### Scene 10: Caller Transfer (3 minutes)

**Facilitator**: "Now let's see how John is seamlessly transferred to Bob."

**Steps:**
1. **System Moves Caller**: John is moved to transfer room
2. **Seamless Transition**: Show caller experience during transfer
3. **New Connection**: John now connected with Bob
4. **Context Introduction**: Bob introduces himself with context

**Demo Script:**
```
Facilitator: "Notice how John is seamlessly moved from Alice to Bob without
             any interruption. The transfer is completely transparent to John.
             Bob now has all the context he needs to help John effectively."
```

### Scene 11: Resolution (4 minutes)

**Facilitator": "Bob helps John resolve his issue."

**Sample Resolution Conversation:**
```
Bob: "Hi John, I'm Bob from technical support. Alice briefed me on your
      account access issue. I understand you're not receiving password
      reset emails. Let me check your account status."

John: "Yes, that's right. I really need to get into my account."

Bob: "I can see the issue here, John. Your account has a verification
      flag that's preventing the reset emails. I can clear that for you
      right now. There we go! Try requesting a password reset now."

John: "Great! I just requested it and I received the email this time.
      Thank you so much for your help!"

Bob: "You're welcome, John. Is there anything else I can help you with today?"

John: "No, that's all. Thank you again!"

Bob: "Have a great day, John!"
```

### Scene 12: Call Completion (2 minutes)

**Facilitator**: "The call is completed successfully."

**Steps:**
1. **Call Ends**: John and Bob end the call
2. **System Updates**: Call status and metrics updated
3. **Analytics Generated**: Transfer success metrics calculated
4. **Follow-up Created**: Optional follow-up tasks

**Demo Script:**
```
Facilitator: "John's issue is resolved, and the call ends successfully.
             Our system automatically updates all the metrics, logs the
             transfer as successful, and generates analytics for
             performance tracking."
```

### Scene 13: Analytics and Reporting (3 minutes)

**Facilitator**: "Let's look at the analytics and reporting features."

**Show:**
1. **Transfer Dashboard**: Display transfer metrics
2. **Agent Performance**: Show individual agent stats
3. **Call Quality Metrics**: Display audio/video quality data
4. **AI Summary Accuracy**: Show summary effectiveness

**Sample Metrics:**
```
Transfer Success Rate: 100%
Average Transfer Time: 2 minutes 15 seconds
Caller Satisfaction: 5/5
AI Summary Accuracy: 95%
Agent Efficiency: 8 transfers/hour
```

### Scene 14: Q&A (5 minutes)

**Facilitator**: "Now I'd be happy to answer any questions about the system."

**Common Questions to Prepare For:**
1. **Security**: "How is caller data protected?"
2. **Scalability**: "How many concurrent calls can the system handle?"
3. **Integration**: "Can this integrate with our existing CRM?"
4. **Customization**: "Can the AI summary be customized?"
5. **Deployment**: "What deployment options are available?"

### Scene 15: Conclusion (2 minutes)

**Facilitator**: "Thank you for attending today's demo. Let me summarize what we've seen."

**Summary Points:**
- Seamless warm transfer workflow
- AI-powered call summarization
- Real-time video/audio communication
- Comprehensive analytics and reporting
- Easy integration with existing systems

**Call to Action:**
- "We'd be happy to schedule a technical deep-dive"
- "We can provide a trial environment for testing"
- "Our team can help with integration planning"
- "Contact us for pricing and implementation details"

## Demo Preparation Checklist

### Before Demo
- [ ] Verify all services are running
- [ ] Test agent and caller accounts
- [ ] Prepare sample data and scenarios
- [ ] Test audio/video equipment
- [ ] Prepare demo environment
- [ ] Have backup plans ready

### During Demo
- [ ] Start on time
- [ ] Introduce system and participants
- [ ] Follow demo script timing
- [ ] Highlight key features
- [ ] Handle technical issues gracefully
- [ ] Engage with audience

### After Demo
- [ ] Send follow-up materials
- [ ] Schedule next steps
- [ ] Collect feedback
- [ ] Address outstanding questions
- [ ] Provide technical documentation

## Technical Demo Notes

### System Requirements for Demo
- Stable internet connection
- Modern web browser (Chrome, Firefox, Safari)
- Audio/video permissions enabled
- Test accounts configured

### Common Demo Issues and Solutions
1. **Audio/Video Not Working**
   - Check browser permissions
   - Verify device settings
   - Test with different browsers

2. **Connection Issues**
   - Check network connectivity
   - Verify LiveKit server status
   - Restart services if needed

3. **Transfer Failures**
   - Verify agent availability
   - Check room permissions
   - Review transfer configuration

4. **AI Summary Issues**
   - Verify LLM API credentials
   - Check model availability
   - Review prompt configuration

## Demo Variations

### Quick Demo (10 minutes)
- Skip detailed explanations
- Focus on key features only
- Use pre-recorded scenarios
- Minimize technical details

### Technical Deep Dive (30 minutes)
- Show code and architecture
- Demonstrate API endpoints
- Explain integration options
- Discuss security features

### Executive Demo (15 minutes)
- Focus on business benefits
- Show ROI and metrics
- Minimize technical details
- Emphasize competitive advantages

## Success Metrics

### Demo Success Indicators
- Audience engagement level
- Questions asked during Q&A
- Follow-up meeting requests
- Trial environment requests
- Positive feedback received

### Continuous Improvement
- Collect feedback after each demo
- Update demo script based on feedback
- Test new features in demo environment
- Train team on demo best practices
