class Task {
    constructor(id, title, done = false, delays = null, timestamp = null) {
        this.id = id;
        this.title = title;
        this.done = done;
        this.delays = delays;
        this.timestamp = timestamp;
    }
}

export default Task;
