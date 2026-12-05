import "./../styles/Profile.css";

function ProfileCard() {

    const student =
        JSON.parse(localStorage.getItem("student")) || {};

    return (

        <div className="profile-card">

            <div className="profile-avatar">

                {student.first_name?.charAt(0)}

            </div>

            <h2>
                {student.first_name} {student.last_name}
            </h2>

            <p>{student.email}</p>

            <button className="edit-photo-btn">
                Edit Photo
            </button>

        </div>

    );

}

export default ProfileCard;