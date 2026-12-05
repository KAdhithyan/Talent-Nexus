import "../styles/Cards.css";

function LatestJobs() {

  const jobs = [
    "React Developer",
    "Python Developer",
    "AI Engineer",
    "Full Stack Developer",
    "Frontend Developer",
  ];

  return (

    <div className="dashboard-box">

      <h2>Latest Jobs</h2>

      {jobs.map((job, index) => (

        <div
          key={index}
          className="job-item"
        >
          {job}
        </div>

      ))}

    </div>

  );

}

export default LatestJobs;