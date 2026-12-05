function PersonalInfo({ profile, setProfile }) {

    const handleChange = (e) => {

        setProfile({

            ...profile,

            [e.target.name]: e.target.value

        });

    };

    return (

        <div className="profile-section">

            <h2>Personal Information</h2>

            <div className="info-grid">

                <div>

                    <label>First Name</label>

                    <input
                        type="text"
                        name="first_name"
                        value={profile.first_name}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>Last Name</label>

                    <input
                        type="text"
                        name="last_name"
                        value={profile.last_name}
                        onChange={handleChange}
                    />

                </div>

                <div>

                    <label>Email</label>

                    <input
                        type="email"
                        name="email"
                        value={profile.email}
                        readOnly
                    />

                </div>

                <div>

                    <label>Phone</label>

                    <input
                        type="text"
                        name="phone"
                        value={profile.phone || ""}
                        onChange={handleChange}
                    />

                </div>

            </div>

        </div>

    );

}

export default PersonalInfo;