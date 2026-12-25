import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

function RoomDetails() {
  const { id } = useParams();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`http://localhost:8080/api/rooms/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Room not found");
        }
        return response.json();
      })
      .then((data) => setRoom(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <h2>Loading room details...</h2>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>{room.roomName}</h1>
      <p>Location: {room.location}</p>
      <p>Price: ₹{Number(room.amount).toLocaleString("en-IN")}/day</p>
    </div>
  );
}

export default RoomDetails;
