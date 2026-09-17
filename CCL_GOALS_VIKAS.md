# CCL Goals — as per Vikas (verbatim)

This document is a verbatim record of Vikas's own statements defining the
Common Control Library (CCL) architecture and requirements, extracted
directly from the conversation. Nothing here is paraphrased or interpreted
by Claude — that's deliberate, so this stays the actual source of truth for
what was asked, not Claude's summary of it. Claude's own plan derived from
these goals is a separate section at the end.

Note on naming: Vikas corrected "CCF" to "CCL" explicitly in point 1 below
("I was calling this as common control library, not CCF... this needs
correction"). This document is titled CCL Goals accordingly, on the
assumption that a later reference to "CCF Goals" was a typo, not a reversal
of that correction. Flag if that assumption is wrong.

---

## 1. Single source of truth, and the nav/rollup structure

> "I hear your views, and sharing mine - evaluate the better, or mix both
> our views and arrive at combined enahncement - There MUST be a SINGLE
> SOURCE OF TRUTH. IT CANNOT BE multiple sources. So, in my view the Admin
> pages that exist (https://grc.prvis.com/admin/ccf/catalog.....for
> example) are the single source of truth. Everyone else (all non-prvis-
> admin, aka the real customers) is then just a consumer of these pages.
> The Framework itself is a collection of multiple pages as it will turn
> out to be. So on left pane (left nav Col), create a collapsable
> collection of URLs, and in this put ISO27001 as the first one. When User
> ( as I) click on this left link, it opens the ISO27001 Tasks for me. ALL
> Tasks, all 220 or 500 of them, as many needed in first tab. in 2nd tab it
> rolls up to the next level (controls - if that's where the tasks roll up
> to), then in third tab it further rolls-up as annex A controls, further
> up in next tab till it reaches the top-most level where it can't be
> rolled-up anymore."

## 2. Corrections and clarifications (five points)

> "Ok, few points covering many things -
> -1 a. I was calling this as common control library, not CCF (aka common
> control framework). this needs correction.
> b. At the end when ALL frameworks are built in this fashion, we need to
> find the common controls and tasks, and unique controls and task - hence
> the name ccl, not ccf.
> -2 now the part where we can't serve admin pages directly to customer -
> you're right, and that's how it is supposed to be. Admin pages are
> essentially backend GUI to maintain entire GRC framework. It is
> accessible by only few admins and auditors to keep updating the controls
> and tasks - so that we remain up to date. this then begs the question -
> what do customers see? check 3rd point.
> -3 They see - what they have purchased. If they have purchased ISo27001
> framework from us, they see the Requirements, control statements, Annex,
> SOA, and distilling all THESE down - a laundry list of tasks that needs
> to be completed to become compliant. Do they need to complete this
> entire list of tasks - NO. the consultant and the customer tailor the
> set of tasks according to customer's business, org setup, and other
> variables. we need to document these variables as well as an Internal
> guidance page for our consultants. this is where the other non-admin
> pages of grc was built, maybe incomplete or coherent, but genuinely a
> good base. And Good GUI as well - referring to the ZIP i provided to
> you, I personally loved it how it turned out to be.
> -4 Taks - 3 tasks per control - I don't think this is right. Is 3 task
> necessary? can it not be 1 or 4 tasks per control? it very well can be
> depending on what the control statememnt is. The way I see it, look at
> SOA. Each line item is a task, that and completing many of them helps
> you fulfill 1 control. Fulfill many such controls and you have fulfilled
> 1 requirement. that's the relationship ISO27k1 has built in framework.
> Can each SOA control be broken down further into more tasks instead of
> just 1 - YES, possible. Wherever it is complex or cluster of tasks -
> sure can be further broken down.
> -5 Editing - Editing of ALL fields should only be possible At Admin
> level, for everything (referring to the admin pages). customer can only
> edit a task parameter that is NOT set in the admin pages - like
> completion status. Everything else that is set in admin pages - like
> task name, type, etc. IS NOT EDITABLE by the customer.
> Customer can add more custom Tasks - absolutely possible, that are not
> available in the framework, or in Task library.
> A good example of this is: Control Type Mapped standards Owner Work
> Checks Status -> which ones do you think are coming from admin pages?
> They are not editable.
> did I leave anything?"

## 3. Confirmation, plus style preference

> "good - we're on same page to the appraoch on all points - completely
> answered.
> about the style.css - I kind of liked all - mostly the /programme page,
> and the control and checks pages - though we're not going to name it
> that - it's an odd name for a page"

## 4. Direct build instruction (no further discussion wanted)

> "confirm what - no clue what you're talking about. do this - build the
> /programme page that exists, as is, with it's available styles. then it
> has further /programme/project page as well. build 1 project page with a
> different style and let's see."

## 5. Style feedback and a page-location correction

> "your programme page style is off by a mile, when compared to original
> programme page. the font size, smoothness, color, eveything is different
> in visualization.
> I am sure there was a project page also - could be a /project and not
> /programme/project, so check it. your /programme/project page throws 404
> - try to build it using the project page available in zip."

## 6. Why is the project page not like the programme page

> "ok, so now tell me - why the project page is NOT like programme page?"

## 7. Screenshot comparison — programme, and requirement for project-level access control

> "/programme - 2 screenshots at same resolution - guess which is yours and
> what is it lacking?
> /project - your page is terrible. it should essentially cover everything
> the programme page has - specific to 1 project, and who has access to it
> - a settings page where access is also assigned. those not assigned, DO
> NOT get access, even if they're a member on programme page. for everyone,
> programm is a cluster of only what they're allowed access-to."

## 8. Scope correction — both screenshots were /programme

> "you have to build all that anyways, for now I am concerned about the
> vanilla GUI that you have. it is not as interesting as I have shown. And
> the two screenshots I gave - are programme pages, not project pages"

## 9. Detailed responses on justification/approval, custom task category, CCL-as-data-lake, and request to compare zip UI side-by-side

> "referring to your bullets
> -1 cool. this is good
> -2 & 3 - spot-on, and must say - good suggestions. I'd also add - in
> justification col, create two fields, a comment (Justfication) and an
> approver. Nothing gets submitted without the approval.
> -4 Ok to your statement
> -5 exactly - and note that this was just an example. Actual task list has
> more such feilds in the wireframe.
>
> Now to your questions:
> 1 - Yes. That's the whole point of CCL - Guess why there is "Common" word
> in CCL?
> what we need - Assume, a customer is a SaaS service provider currently
> working through SOC2. Based on customer's indsutry, service, customer
> base, products, customer may need more frameworks. These attributes are
> embeded in customer's /tenant's profile page by Prvis consultant.
> Based on these classifications, as well as prvis admin's wish and will,
> customer gets to see a section in their login page - in grc dashboard and
> in unified dashboard - Current SOC2 completion 40%. ISO27001 completion
> 25%, GDPR completion 30%, HIPAA completion 22% (if their product is for
> healthcare - going back to the profile page and the attributes there).
> Now assume customer bought ISO27001 with us - the moment the framework is
> loaded in customer's profile - it matches the common tasks automatically
> and points to them for completeness of ISO27001.
> Remember, since the controls are common, the tasks are common too.
> Enable MFA on endpoints for example - is a task. And it exists in ALMOST
> ALL Major frameworks in the world, just not in SOC2 and in ISO27k1.
>
> 2. Custom tasks asks need to stay visibly distinct from framework-sourced
> ones - YES. We need a new col with certain category on task page for
> thsi. mention Custom (we need to find what we can use a title of this
> category, maybe refer vanta) against a custom task and Standard/framework
> for framework/standards sourced tasks. Anothe fall-out from here should
> be - that every months all custom tasks across prvis must be reviewed by
> backend team - to see if there is a common theme and should some of these
> custom tasks need to be adopted as standard/framework sourced tasks.
>
> 3. Agree with you. and taht's where the distinction of the Common control
> library vs Customer's list of tasks is. Think of the CCL as data-lake,
> and the customer's collection/list of tasks as a non-synchronous
> downstream subset of that data - derived from the datalake but now in a
> table of another DB. Nothing auto-propagates down the line to the
> customer, as it will break customer journey, frameworks sanctity and the
> flow. If an Admin edits a Task, it gets edited and remains in CCL. the
> consultant then can remove the old task and add new task for customer.
>
> do give a thought to the UI built in the ZIP I shared with you. I loved
> it. your pages and the pages there are of different looks and feel and
> touch. can you, make 1 page similar to what was in the zip, so that I can
> view and evaluate both of them side-by-side?"

## 10. Style preference detail

> "good - we're on same page to the approach on all points - completely
> answered.
> about the style.css - I kind of liked all - mostly the /programme page,
> and the control and checks pages - though we're not going to name it
> that - it's an odd name for a page"

*(repeated here as it directly informs the CCL admin page's visual design
— reuse the /programme design system, not a new one)*

## 11. Direct feedback on being unable to visually verify

> "project page is built, and you're still not able to get the style
> right. bigger problem is - you're blind to what you're building, you
> can't tell difference between blue to teal to organge to shit"

## 12. Directive to stop CSS iteration and start building pages

> "leave the CSS, you spent more than 18 minutes of constant cmd run over
> it. Not useful. build other pages - starting from the CCL iso27001 page"

## 13. Critical scope correction — CCL is not customer-facing

> "the CCL, was NOT Cusotmer facing - appreciate if you extract what I said
> about ISO27001 pages in CCL. yes?"

---

## Claude's plan, derived from the above (not verbatim — this section is Claude's own synthesis)

1. **CCL lives entirely under `/admin`** (extends `/admin/ccf/catalog`), gated
   `global_admin` staff-only, same as `/control-library`. Never customer-facing.
2. **Per-framework page** (ISO 27001 first), reached via a collapsible
   framework list in the left nav, with four tabs ordered most-granular-first:
   **Tasks → Controls → Annex A → Framework**.
3. **Tasks are variable in count per control** (SOA-line-item model — 1 to
   however many the control statement actually requires), not a fixed number.
4. **All fields admin-authored, admin-only-editable** in this view: task
   name, type, mapped standards, work, checks. Customer-side editability
   (status, owner assignment, custom tasks) is a *different* surface
   entirely (the non-admin, purchased-framework pages), out of scope for
   the pages being built right now.
5. **Justification + approver fields**, required together, wherever a
   task/control is tailored out for a customer (this belongs to the
   consultant-facing tailoring workflow, not the CCL admin pages
   themselves, but the CCL is where the source task/control they're
   tailoring *from* is defined).
6. **Visual design**: reuse `/programme`'s real, verified design system
   (same shell, same CSS classes, same colour tokens) — not a new one.
7. Building order right now, per direct instruction: **CCL ISO 27001 admin
   page first**, screenshot-verified locally before pushing (lesson from
   the colour-fix regression — never push unseen again).
