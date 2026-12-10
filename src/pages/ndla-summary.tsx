export function NdlaSummary() {
  return (
    <div className="ndla-summary">
      <p className="kicker">Project summary</p>
      <h2>Product designer on the line of credit</h2>
      <dl className="ndla-summary-facts">
        <div>
          <dt>Role</dt>
          <dd>Product designer at Wells Fargo</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>About two months, end to end</dd>
        </div>
        <div>
          <dt>Product</dt>
          <dd>New Digital Lending Application</dd>
        </div>
      </dl>
      <p>
        Small business owners needed a line of credit, and the application was getting in the way. I owned the flow.
        That was what an owner had to enter, what the bank still had to review, and the handoff engineering could build.
      </p>
      <h3>The issue</h3>
      <p>
        A flagged file could sit for 2 to 7 days. The form was long, and after submit it was not clear what the bank
        still needed. With the product managers, the goal was to cut 3 to 4 days from that wait.
      </p>
      <h3>How the work was done</h3>
      <p>
        I wrote the requirements with the product managers, including how we would know the wait had got shorter. I
        checked feasibility with engineering before the handoff. Legal and compliance set what the form was allowed to
        ask. The business team held the line on what the credit product had to do.
      </p>
      <p className="ndla-summary-note">
        These screens are a rebuilt version of Wells Fargo’s business line of credit, so the case can be shared.
      </p>
    </div>
  );
}
