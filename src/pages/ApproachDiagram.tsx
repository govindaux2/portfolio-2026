import './approach-diagram.css';

const ASSET = '/work/illumine-v2/approach';

function Pill({ name, n }: { name: string; n: string }) {
  return (
    <div className={`dt-pill dt-pill--${name.toLowerCase()}`}>
      {name}
      <span className="dt-badge">
        <img src={`${ASSET}/badge.svg`} alt="" />
      </span>
      <span className="dt-num">{n}</span>
    </div>
  );
}

export function ApproachDiagram() {
  return (
    <div className="dt-fit">
      <div className="dt">
        <div className="dt-marker">
          <b>02</b>
          <span>My Approach</span>
        </div>

        <div className="dt-orb">
          <img src={`${ASSET}/orb.svg`} alt="" />
          <div className="dt-track" aria-hidden="true" />
          <div className="dt-shine dt-shine-bloom" aria-hidden="true">
            <div className="dt-shine-glow" />
          </div>
          <div className="dt-shine" aria-hidden="true">
            <div className="dt-shine-glow" />
          </div>
          <p className="dt-label dt-words">
            Iterated
            <br />
            Continuously
          </p>
        </div>

        <div className="dt-stage dt-stage--empathize">
          <p className="dt-copy">
            Emotionally connecting with childminders &amp; parents through interviews, surveys and
            focus groups.
          </p>
          <Pill name="Empathize" n="1" />
        </div>
        <div className="dt-stage dt-stage--define">
          <Pill name="Define" n="2" />
          <p className="dt-copy">
            Synthesised insights gained from users to know the target users, their challenges,
            compare the options available in the market &amp; finally framed the problem.
          </p>
        </div>
        <div className="dt-stage dt-stage--ideate">
          <Pill name="Ideate" n="3" />
          <p className="dt-copy">
            Came up with hypothetical ideas that would simplify the caregiver’s daily activities
            &amp; help them to focus more on the child’s growth and development.
          </p>
        </div>
        <div className="dt-stage dt-stage--prototype">
          <p className="dt-copy">
            Prioritised the features based on user’s feedback &amp; crafted intuitive options to
            materialize the selected ideas.
          </p>
          <Pill name="Prototype" n="4" />
        </div>
        <div className="dt-stage dt-stage--test">
          <p className="dt-copy">
            Tested out the final solution with caregivers and parents, to know their struggles with
            the proposed solution and adopted feedback to improve the solution further.
          </p>
          <Pill name="Test" n="5" />
        </div>

        <h2 className="dt-title">
          DESIGN
          <br />
          THINKING
        </h2>
      </div>
    </div>
  );
}
