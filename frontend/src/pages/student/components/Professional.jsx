function Professional({ profile, setProfile }) {

    const handleChange = (e) => {

        setProfile({

            ...profile,

            [e.target.name]: e.target.value

        });

    };

    return (

        <div className="profile-section">

            <h2>Professional Information</h2>

            <div className="info-grid">

                <div className="full-width">

                    <label>Skills</label>

                    <input
                        type="text"
                        name="skills"
                        placeholder="React, FastAPI, Python, PostgreSQL"
                        value={profile.skills || ""}
                        onChange={handleChange}
                    />

                </div>

                <div className="full-width">

                    <label>About Me</label>

                    <textarea
                        name="about"
                        rows="6"
                        placeholder="Tell recruiters about yourself..."
                        value={profile.about || ""}
                        onChange={handleChange}
                    />

                </div>

            </div>

        </div>

    );

}

export default Professional;