class User {
    constructor(id, username, email, passwordHash, avatarUrl, createdAt, updatedAt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
        this.avatarUrl = avatarUrl;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    toJSON() {
        return {
            id: this.id,
            username: this.username,
            email: this.email,
            avatarUrl: this.avatarUrl,
            createdAt: this.createdAt
        };
    }
}

module.exports = User;