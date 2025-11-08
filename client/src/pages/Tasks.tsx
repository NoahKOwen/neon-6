import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface Task {
  id: number;
  title: string;
  description: string;
  submissionUrl: string;
  reward: number;
  status: string;
  createdAt: string;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [checkinStatus, setCheckinStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    submissionUrl: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchTasks();
    fetchCheckinStatus();
  }, [navigate]);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      setMessage("Failed to fetch tasks");
    }
  };

  const fetchCheckinStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/checkin/status", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setCheckinStatus(data);
      }
    } catch (error) {
      console.error("Failed to fetch checkin status");
    } finally {
      setLoading(false);
    }
  };

  const submitTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newTask),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Task submitted successfully!");
        setNewTask({ title: "", description: "", submissionUrl: "" });
        fetchTasks();
      } else {
        setMessage(data.error || "Failed to submit task");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setSubmitLoading(false);
    }
  };

  const dailyCheckin = async () => {
    setSubmitLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Daily check-in successful! +1 XNRT earned");
        fetchCheckinStatus();
      } else {
        setMessage(data.error || "Check-in failed");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Tasks & Check-in
            </h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {message && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              {message}
            </div>
          )}

          {/* Daily Check-in Section */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Daily Check-in</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">
                  Earn 1 XNRT token for daily check-in
                </p>
                {checkinStatus?.lastCheckin && (
                  <p className="text-sm text-gray-500">
                    Last check-in:{" "}
                    {new Date(checkinStatus.lastCheckin).toLocaleDateString()}
                  </p>
                )}
              </div>
              <button
                onClick={dailyCheckin}
                disabled={submitLoading || checkinStatus?.canCheckin === false}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {submitLoading ? "Processing..." : "Check In"}
              </button>
            </div>
            {checkinStatus?.canCheckin === false && (
              <p className="text-red-600 text-sm mt-2">
                You have already checked in today. Come back tomorrow!
              </p>
            )}
          </div>

          {/* Submit New Task */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Submit New Task</h2>
            <form onSubmit={submitTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  required
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Describe the task you completed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Submission URL
                </label>
                <input
                  type="url"
                  required
                  value={newTask.submissionUrl}
                  onChange={(e) =>
                    setNewTask({ ...newTask, submissionUrl: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/proof-of-completion"
                />
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {submitLoading ? "Submitting..." : "Submit Task"}
              </button>
            </form>
          </div>

          {/* Task History */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">
              Your Task Submissions
            </h2>
            {tasks.length === 0 ? (
              <p className="text-gray-600">No tasks submitted yet.</p>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {task.title}
                        </h3>
                        <p className="text-gray-600 mt-1">{task.description}</p>
                        <a
                          href={task.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-500 text-sm mt-2 inline-block"
                        >
                          View Submission →
                        </a>
                      </div>
                      <div className="text-right">
                        <div
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            task.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : task.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {task.status}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Reward: {task.reward} XNRT
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(task.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
