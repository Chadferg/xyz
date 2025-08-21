# Meeting Minutes - Closed Items Procedure

## Overview
When processing meeting transcripts, closed/completed action items should remain in their normal location within the meeting minutes structure and **NOT** be moved to separate sections. They should be marked with "Closed" status and include completion information.

## Procedure for Handling Closed Items

### 1. Identification Phase
The agent identifies closure statements such as:
- "That action is effectively closed"
- "Completion date noted as [date]"
- "We'll log this formally with [person] as the action owner"
- "[Action] is complete"

### 2. Information Extraction
For each closure statement, extract:
- **Core Action**: What was completed (summarized, not verbatim transcript)
- **Responsible Person**: Who completed it
- **Completion Date**: When it was completed (in YYYY-MM-DD format)
- **Reference**: Any reference to previous meeting minutes or action numbers

### 3. Status Assignment Rules

#### For Existing Action Items (from previous meetings):
- **Status**: "Closed" 
- **Due Date**: Keep original due date
- **Completion Date**: Add new field with actual completion date
- **Notes**: Add completion information

#### For New Items Being Closed in Current Meeting:
- **Status**: "Closed"
- **Due Date**: Completion date (since it's already done)
- **Notes**: "Completed as discussed in meeting"

### 4. Display Standards

All action items (Open and Closed) appear in the same Action Items section:

```
ACTION ITEMS
| Ref No | Description | Assigned To | Due Date | Status | Completion Date | Priority |
|--------|-------------|-------------|----------|---------|----------------|----------|
| ACT-001| Safety procedure | John | 2025-05-01 | Closed | 2025-05-01 | High |
| ACT-002| Training session | Sarah | 2025-06-15 | Open | - | Medium |
| ACT-003| Report prep | Mike | 2025-05-25 | Open | - | Medium |
```

### 5. Visual Indicators (HTML/UI)
- **Open items**: Normal styling
- **Closed items**: 
  - Light gray background or strikethrough text
  - Green status badge
  - Completion date displayed
  - NOT moved to separate section

### 6. Data Structure
```json
{
  "action_items": [
    {
      "ref_no": "ACT-MEET-2025-001",
      "description": "Complete health & safety procedure",
      "responsible_person": "John",
      "due_date": "2025-05-01",
      "completion_date": "2025-05-01",
      "status": "Closed",
      "priority": "High",
      "notes": "Completed as per meeting discussion"
    },
    {
      "ref_no": "ACT-MEET-2025-002", 
      "description": "Arrange safety training for new team members",
      "responsible_person": "Sarah",
      "due_date": "2025-06-15",
      "completion_date": null,
      "status": "Open",
      "priority": "Medium",
      "notes": ""
    }
  ]
}
```

### 7. Integration with Previous Meeting Minutes

When processing a new meeting:

1. **Load Previous Action Items**: Get open items from previous meetings
2. **Match Closure Statements**: Attempt to match closure statements with existing open items
3. **Update Status**: Mark matched items as closed with completion information
4. **Carry Forward**: Include all previous items (now updated) in current meeting minutes
5. **Add New Items**: Add any new action items from current meeting

### 8. Numbering System

- **Continuing Items**: Keep original reference numbers
- **New Items**: Assign new sequential numbers
- **Closed Items**: Retain original numbers, update status only

### 9. Meeting Minutes Template Integration

The standard meeting minutes template includes:

```markdown
## Action Items

All action items are listed below with current status. Closed items remain visible for tracking and reference.

| Item | Description | Assigned | Due | Status | Completion | Priority |
|------|-------------|----------|-----|---------|------------|----------|
| 01.001.01 | Previous item now closed | John | 2025-05-01 | ✅ Closed | 2025-05-01 | High |
| 01.001.02 | Continuing open item | Sarah | 2025-06-15 | 🔴 Open | - | Medium |
| 01.002.01 | New item from this meeting | Mike | 2025-05-25 | 🔴 Open | - | Medium |
```

### 10. Error Handling

If closure information cannot be matched to existing items:
- Create new closed item with available information
- Flag for manual review
- Add note: "Closure referenced in meeting - verify against previous minutes"

## Benefits of This Approach

1. **Continuity**: All items visible in one place
2. **Transparency**: Clear audit trail of what was completed
3. **Accountability**: Completion dates and responsible parties tracked
4. **Historical Reference**: Previous items remain accessible
5. **Status Clarity**: Visual distinction between open/closed without separation

## Implementation Notes

- Closed items should be styled differently (e.g., lighter text, green status badge) but remain in the main action items list
- Never create separate "Closed Items" or "Completed Actions" sections
- Always preserve the original item numbering system
- Include completion date as a separate field from due date
