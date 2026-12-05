function SocialLinks({ profile, setProfile }) {

    const handleChange = (e) => {

        setProfile({

            ...profile,

            [e.target.name]: e.target.value

        });

    };

    return (

        <div className="profile-section">

            <h2>Social Links</h2>

            <div className="info-grid">

                <div>

                    <label>LinkedIn</label>

                    <input
                        type="url"
                        name="linkedin"
                        placeholder="https://linkedin.com/in/username"
                        value={profile.linkedin || ""}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>GitHub</label>

                    <input
                        type="url"
                        name="github"
                        placeholder="https://github.com/username"
                        value={profile.github || ""}
                        onChange={handleChange}
                    />

                </div>

                <div className="full-width">

                    <label>Portfolio</label>

                    <input
                        type="url"
                        name="portfolio"
                        placeholder="https://yourportfolio.com"
                        value={profile.portfolio || ""}
                        onChange={handleChange}
                    />

                </div>

            </div>

        </div>

    );

}

export default SocialLinks;