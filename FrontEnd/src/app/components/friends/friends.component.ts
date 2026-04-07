import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface User {
  _id: string;
  Fname: string;
  Lname: string;
  Uname: string;
  email: string;
  profileImage?: string | {
    fileName?: string;
    path?: string;
    url?: string;
    uploadDate?: string;
  };
  isFollowing?: boolean;
  followers?: string[];
  followings?: string[];
}

@Component({
  selector: 'app-friends',
  templateUrl: './friends.component.html',
  styleUrls: ['./friends.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class FriendsComponent implements OnInit {
  searchQuery = '';
  allUsers: User[] = [];
  searchResults: User[] = [];
  suggestedFriends: User[] = [];
  currentUserId: string = '';
  currentUserFollowings: string[] = [];
  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.getCurrentUserId();
    this.loadAllUsers();
  }

  getCurrentUserId() {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.currentUserId = payload._id;
        console.log('Current user ID:', this.currentUserId);
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }

  loadAllUsers() {
    this.loading = true;
    const token = localStorage.getItem('token');

    // Load all users
    this.http.get<any>('http://localhost:3000/api/users/', {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: response => {
        this.allUsers = response.users || response;
        this.loadCurrentUserFollowings();
      },
      error: err => {
        console.error('Error loading users:', err);
        this.loading = false;
      }
    });
  }

  loadCurrentUserFollowings() {
    if (!this.currentUserId) return;
    
    const token = localStorage.getItem('token');
    this.http.get<any>(`http://localhost:3000/api/users/${this.currentUserId}/followings`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: followings => {
        this.currentUserFollowings = followings.map((f: any) => f._id || f.id);
        this.processSuggestions();
        this.loading = false;
      },
      error: err => {
        console.error('Error loading followings:', err);
        // Continue without followings data
        this.processSuggestions();
        this.loading = false;
      }
    });
  }

  processSuggestions() {
    // Filter out current user and already followed users
    this.suggestedFriends = this.allUsers.filter(user => 
      user._id !== this.currentUserId && 
      !this.currentUserFollowings.includes(user._id)
    ).slice(0, 10); // Limit to 10 suggestions

    // Initially show suggestions as search results
    if (!this.searchQuery) {
      this.searchResults = this.suggestedFriends;
    }
  }

  searchUsers(query: string) {
    if (!query.trim()) {
      // Show suggestions when no search query
      this.searchResults = this.suggestedFriends;
    } else {
      // Filter users based on search query
      this.searchResults = this.allUsers.filter(user => 
        user._id !== this.currentUserId &&
        (user.Uname.toLowerCase().includes(query.toLowerCase()) ||
         user.email.toLowerCase().includes(query.toLowerCase()) ||
         `${user.Fname} ${user.Lname}`.toLowerCase().includes(query.toLowerCase()))
      );
    }
  }

  getProfileImageUrl(profileImage: any): string {
    if (!profileImage) return '/default-avatar.svg';
    
    if (typeof profileImage === 'string') {
      if (profileImage.startsWith('http')) return profileImage;
      return `http://localhost:3000/uploads/${profileImage}`;
    }
    
    if (profileImage.fileName) {
      return `http://localhost:3000/uploads/${profileImage.fileName}`;
    }
    
    if (profileImage.url) {
      if (profileImage.url.startsWith('http')) return profileImage.url;
      return `http://localhost:3000/${profileImage.url}`;
    }
    
    return '/default-avatar.svg';
  }

  isUserFollowing(user: User): boolean {
    return this.currentUserFollowings.includes(user._id);
  }

  followUser(user: User) {
    const token = localStorage.getItem('token');
    
    // Check if user is trying to follow themselves
    if (this.currentUserId === user._id) {
      alert('You cannot follow yourself!');
      return;
    }

    this.http.post(`http://localhost:3000/api/users/${user._id}/follow`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        this.currentUserFollowings.push(user._id);
        console.log('Successfully followed user:', user.Uname);
      },
      error: err => {
        console.error('Error following user:', err);
        
        // Handle specific error messages
        if (err.error && err.error.error) {
          if (err.error.error === "can't follow your self") {
            alert('You cannot follow yourself!');
          } else if (err.error.error === "you are allready follow him") {
            alert('You are already following this user!');
            // Update local state
            if (!this.currentUserFollowings.includes(user._id)) {
              this.currentUserFollowings.push(user._id);
            }
          } else {
            alert('Failed to follow user: ' + err.error.error);
          }
        } else {
          alert('Failed to follow user. Please try again.');
        }
      }
    });
  }

  unfollowUser(user: User) {
    const token = localStorage.getItem('token');
    this.http.post(`http://localhost:3000/api/users/${user._id}/unfollow`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        this.currentUserFollowings = this.currentUserFollowings.filter(id => id !== user._id);
        console.log('Successfully unfollowed user:', user.Uname);
      },
      error: err => {
        console.error('Error unfollowing user:', err);
        
        // Handle specific error messages
        if (err.error && err.error.msg) {
          if (err.error.msg === "you can't unfollow your self") {
            alert('You cannot unfollow yourself!');
          } else if (err.error.msg === " you don't follow this user") {
            alert('You are not following this user!');
            // Update local state
            this.currentUserFollowings = this.currentUserFollowings.filter(id => id !== user._id);
          } else {
            alert('Failed to unfollow user: ' + err.error.msg);
          }
        } else {
          alert('Failed to unfollow user. Please try again.');
        }
      }
    });
  }
}
