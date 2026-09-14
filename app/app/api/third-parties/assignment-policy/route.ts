import {NextResponse} from "next/server";
import {z} from "zod";

const email=z.string().trim().email();
const invitedContact=z.object({email,privateEmailExceptionReason:z.string().trim().max(600).optional().default("")});
const requestSchema=z.object({
  assignmentAuthority:z.enum(["customer","vendor"]),
  invitedContacts:z.array(invitedContact).min(1),
  responderEmails:z.array(email),
  approverEmails:z.array(email),
  dualRoleExceptionReason:z.string().trim().max(600).optional().default("")
});

export async function POST(request:Request){
  const parsed=requestSchema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success){
    return NextResponse.json({ok:false,errors:{form:"Enter valid corporate email addresses before saving."}},{status:400});
  }

  const data=parsed.data;
  const invited=new Set(data.invitedContacts.map(contact=>contact.email.toLowerCase()));
  const responders=[...new Set(data.responderEmails.map(value=>value.toLowerCase()))];
  const approvers=[...new Set(data.approverEmails.map(value=>value.toLowerCase()))];
  const errors:Record<string,string>={};
  const personalDomains=new Set(["gmail.com","googlemail.com","outlook.com","hotmail.com","live.com","yahoo.com","icloud.com","proton.me","protonmail.com"]);
  const personalWithoutException=data.invitedContacts.find(contact=>personalDomains.has(contact.email.split("@")[1]?.toLowerCase())&&contact.privateEmailExceptionReason.length<20);
  if(personalWithoutException) errors.contacts="A private email address requires a customer-approved exception reason of at least 20 characters.";

  if(data.assignmentAuthority==="customer"){
    if(responders.length<1) errors.responders="Assign at least one responder.";
    if(approvers.length<1) errors.approvers="Assign at least one approver.";
    if(responders.some(value=>!invited.has(value))||approvers.some(value=>!invited.has(value))){
      errors.form="Responders and approvers must be selected from the invited vendor contacts.";
    }
    const overlap=responders.filter(value=>approvers.includes(value));
    if(overlap.length&&data.dualRoleExceptionReason.length<20){
      errors.exception="Explain why separate responder and approver roles are not practical. Use at least 20 characters.";
    }
  } else if(responders.length||approvers.length){
    errors.form="Customer assignments cannot be supplied when the vendor is authorised to assign roles.";
  }

  if(Object.keys(errors).length){
    return NextResponse.json({ok:false,errors},{status:422});
  }

  return NextResponse.json({
    ok:true,
    policy:{
      assignmentAuthority:data.assignmentAuthority,
      lockedByCustomer:data.assignmentAuthority==="customer",
      questionnaireBlockedUntilRolesAssigned:data.assignmentAuthority==="vendor",
      responderEmails:responders,
      approverEmails:approvers,
      dualRoleExceptionRecorded:Boolean(data.dualRoleExceptionReason)
    }
  });
}
