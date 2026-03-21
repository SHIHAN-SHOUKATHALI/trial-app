import SimplePeer from "simple-peer/simplepeer.min.js";

export class VoiceConnection {
  constructor(userId, userName, channelId, existingSocket, initialMuted = false, initialDeafened = false) {
    this.userId = userId;
    this.userName = userName;
    this.channelId = channelId;
    this.socket = existingSocket;
    this.peers = {}; // Store peer connections
    this.localStream = null;
    this.listeners = {};
    this.muted = initialMuted;
    this.deafened = initialDeafened;
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  async join() {
    try {
      // Get microphone access
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
        video: false,
      });

      // Apply initial mute state
      if (this.muted) {
        this.localStream.getAudioTracks().forEach(track => {
          track.enabled = false;
        });
      }

      this.socket.emit("join-voice", {
        channelId: this.channelId,
        userId: this.userId,
        userName: this.userName,
      });

      // Handle existing users
      this.socket.on("existing-users", (users) => {
        users.forEach((user) => {
          if (user.socketId !== this.socket.id) {
            this.createPeerConnection(user.socketId, true, user);
          }
        });
      });

      // Handle new user joining
      this.socket.on("user-joined", ({ socketId, userId, userName }) => {
        if (socketId !== this.socket.id) {
          this.emit("user-joined", { socketId, userId, userName });
          this.createPeerConnection(socketId, false, { socketId, userId, userName });
        }
      });

      // Handle offers
      this.socket.on("receive-offer", async ({ offer, from }) => {
        try {
          if (!this.peers[from]) {
            this.createPeerConnection(from, false);
          }
          if (this.peers[from] && !this.peers[from].destroyed) {
            await this.peers[from].signal(offer);
          }
        } catch (e) {
          console.warn("Signal error (offer):", e.message);
        }
      });

      // Handle answers
      this.socket.on("receive-answer", ({ answer, from }) => {
        try {
          if (this.peers[from] && !this.peers[from].destroyed) {
            this.peers[from].signal(answer);
          }
        } catch (e) {
          console.warn("Signal error (answer):", e.message);
        }
      });

      // Handle ICE candidates
      this.socket.on("receive-ice-candidate", ({ candidate, from }) => {
        try {
          if (this.peers[from] && !this.peers[from].destroyed) {
            this.peers[from].signal(candidate);
          }
        } catch (e) {
          console.warn("Signal error (ice):", e.message);
        }
      });

      // Handle user mute
      this.socket.on("user-muted", ({ userId, muted }) => {
        this.emit("user-muted", { userId, muted });
      });

      // Handle user deafen
      this.socket.on("user-deafened", ({ userId, deafened }) => {
        this.emit("user-deafened", { userId, deafened });
      });

      // Handle user left
      this.socket.on("user-left", ({ userId }) => {
        if (this.peers[userId]) {
          this.peers[userId].destroy();
          delete this.peers[userId];
        }
        this.emit("user-left", { userId });
      });

      this.emit("ready");
    } catch (error) {
      console.error("Failed to join voice:", error);
      this.emit("error", error);
    }
  }

  createPeerConnection(peerId, initiator, userInfo = {}) {
    const peer = new SimplePeer({
      initiator,
      streams: [this.localStream],
      config: {
        iceServers: [
          { urls: ["stun:stun.l.google.com:19302"] },
          { urls: ["stun:stun1.l.google.com:19302"] },
          { urls: ["stun:stun2.l.google.com:19302"] },
        ],
      },
    });

    peer.on("signal", (data) => {
      if (data.type === "offer") {
        this.socket.emit("send-offer", { offer: data, to: peerId });
      } else if (data.type === "answer") {
        this.socket.emit("send-answer", { answer: data, to: peerId });
      } else {
        this.socket.emit("send-ice-candidate", { candidate: data, to: peerId });
      }
    });

    peer.on("stream", (stream) => {
      this.emit("stream", { peerId, stream, userInfo });
    });

    peer.on("error", (error) => {
      console.error("Peer error with", peerId, ":", error);
      if (this.peers[peerId]) {
        this.peers[peerId].destroy();
        delete this.peers[peerId];
      }
    });

    peer.on("close", () => {
      if (this.peers[peerId]) {
        delete this.peers[peerId];
      }
    });

    this.peers[peerId] = peer;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
      this.socket.emit("toggle-mute", { channelId: this.channelId, muted });
      this.emit("local-muted", { muted });
    }
  }

  setDeafened(deafened) {
    this.deafened = deafened;
    this.socket.emit("toggle-deafen", { channelId: this.channelId, deafened });
    this.emit("local-deafened", { deafened });
  }

  getLocalStream() {
    return this.localStream;
  }

  getPeerStream(peerId) {
    return this.peers[peerId];
  }

  leave() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
    }
    Object.values(this.peers).forEach((peer) => peer.destroy());
    this.peers = {};
    this.socket.emit("leave-voice", { channelId: this.channelId });
    this.emit("disconnected");
  }

  disconnect() {
    this.leave();
  }
}

export default VoiceConnection;
