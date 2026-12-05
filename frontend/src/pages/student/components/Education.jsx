function Education({ profile, setProfile }) {

    const handleChange = (e) => {

        setProfile({

            ...profile,

            [e.target.name]: e.target.value

        });

    };

    return (

        <div className="profile-section">

            <h2>Education</h2>

            <div className="info-grid">

                <div>

                    <label>College</label>

                    <input
                        type="text"
                        name="college"
                        value={profile.college || ""}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>Degree</label>

                    <input
                        type="text"
                        name="degree"
                        value={profile.degree || ""}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>Branch</label>

                    <input
                        type="text"
                        name="branch"
                        value={profile.branch || ""}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>CGPA</label>

                    <input
                        type="text"
                        name="cgpa"
                        value={profile.cgpa || ""}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>Graduation Year</label>

                    <input
                        type="text"
                        name="graduation_year"
                        value={profile.graduation_year || ""}
                        onChange={handleChange}
                    />

                </div>

            </div>

        </div>

    );

}

export default Education;