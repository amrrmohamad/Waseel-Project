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
  age: number;
  profileImage?: string | {
    fileName?: string;
    path?: string;
    url?: string;
    uploadDate?: string;
  };
  followings?: string[];
  followers?: string[];
  birthday?: string;
  city?: string;
  phone?: string;
  bio?: string;
}

interface Post {
  _id: string;
  createdBy: string;
  content?: {
    text?: string;
    media?: {
      url: string;
      mediaType: string;
    };
  };
  text?: string;
  privacy?: string;
  likesCount: number;
  shareCount: number;
  commentsCount: number;
  createdAt: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  posts: Post[] = [];
  selectedFile: File | null = null;
  isEditing: boolean = false;
  editForm: Partial<User> = {};
  
  // Post editing properties
  editingPostId: string | null = null;
  editPostForm: {
    content: string;
    privacy: string;
  } = {
    content: '',
    privacy: 'Public'
  };

  // Followers/Following modal properties
  showFollowersModal: boolean = false;
  showFollowingModal: boolean = false;
  followersList: User[] = [];
  followingsList: User[] = [];
  loadingFollowers: boolean = false;
  loadingFollowing: boolean = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    console.log('ProfileComponent initialized');
    this.loadProfile();

    // Add a fallback in case API fails - remove this after debugging
    setTimeout(() => {
      if (!this.user) {
        console.log('No user loaded after 3 seconds, creating test user');
        this.user = {
          _id: 'test',
          Fname: 'Test',
          Lname: 'User',
          Uname: 'testuser',
          email: 'test@example.com',
          age: 25
        };
      }
    }, 3000);
  }

  hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  getCurrentUserId(): string | null {
    const token = localStorage.getItem('token');
    console.log('Token from localStorage:', token ? 'exists' : 'not found');

    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('Token payload:', payload);
      return payload._id || payload.id;
    } catch (error) {
      console.error('Error parsing token:', error);
      return null;
    }
  }

  loadProfile() {
    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) {
      console.error('No user ID found in token');
      alert('Please log in to view profile');
      return;
    }

    console.log('Loading profile for user ID:', currentUserId);

    this.http.get<any>(`http://localhost:3000/api/users/${currentUserId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: response => {
        console.log('Profile response:', response);
        this.user = response.data || response;
        this.editForm = { ...this.user };
        console.log('Profile loaded:', this.user);
        // Load posts after profile is loaded
        this.loadPosts();
      },
      error: err => {
        console.error('Error loading profile:', err);
        alert('Failed to load profile. Please refresh the page.');
      }
    });
  }

  loadPosts() {
    // Get all posts and filter for current user's posts
    this.http.get<any>('http://localhost:3000/api/posts/', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: response => {
        const allPosts = response.data || response;
        // Filter posts created by the current user
        if (this.user) {
          this.posts = allPosts.filter((post: any) =>
            post.createdBy._id === this.user!._id ||
            post.createdBy === this.user!._id
          );
        }
        console.log('User posts loaded:', this.posts);
      },
      error: err => {
        console.error('Error loading posts:', err);
      }
    });
  }

  startEditing() {
    this.isEditing = true;
    this.editForm = { ...this.user };
  }

  cancelEditing() {
    this.isEditing = false;
    this.editForm = {};
  }

  saveProfile() {
    if (!this.user) return;

    this.http.patch(`http://localhost:3000/api/users/${this.user._id}`, this.editForm, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    }).subscribe({
      next: response => {
        // Reload the profile to get the updated data
        this.loadProfile();
        this.isEditing = false;
        alert('Profile updated successfully!');
      },
      error: err => {
        console.error('Error updating profile:', err);
        alert('Failed to update profile. Please try again.');
      }
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      console.log('File selected:', file);
      console.log('File type:', file.type);
      console.log('File size:', file.size);
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB.');
        return;
      }
      
      this.selectedFile = file;
      console.log('Selected file set:', this.selectedFile);
    }
  }

  uploadProfilePic() {
    console.log('uploadProfilePic called');
    console.log('Selected file:', this.selectedFile);
    console.log('User:', this.user);
    
    if (!this.selectedFile || !this.user) {
      console.log('Missing file or user');
      return;
    }

    const formData = new FormData();
    formData.append('profileImage', this.selectedFile);
    
    console.log('FormData created, making request...');
    console.log('Endpoint:', `http://localhost:3000/api/users/profile/image`);
    console.log('Token:', localStorage.getItem('token') ? 'exists' : 'missing');

    this.http.post(`http://localhost:3000/api/users/profile/image`, formData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: response => {
        console.log('Upload successful:', response);
        this.loadProfile();
        alert('Profile picture updated!');
        this.selectedFile = null;
        
        // Reset the file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      },
      error: err => {
        console.error('Error uploading profile picture:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        console.error('Error details:', err.error);
        
        let errorMessage = 'Failed to upload profile picture. ';
        if (err.status === 401) {
          errorMessage += 'Please log in again.';
        } else if (err.status === 400) {
          errorMessage += 'Invalid file format or size.';
        } else {
          errorMessage += 'Please try again.';
        }
        
        alert(errorMessage);
      }
    });
  }

  getPostContent(post: Post): string {
    return post.content?.text || post.text || '';
  }

  getPostImageUrl(post: Post): string | null {
    const mediaUrl = post.content?.media?.url;
    if (!mediaUrl) return null;
    if (mediaUrl.startsWith('http')) return mediaUrl;
    return `http://localhost:3000/${mediaUrl}`;
  }

  // Post editing methods
  startEditingPost(post: Post) {
    this.editingPostId = post._id;
    this.editPostForm = {
      content: this.getPostContent(post),
      privacy: post.privacy || 'Public'
    };
  }

  cancelPostEditing() {
    this.editingPostId = null;
    this.editPostForm = {
      content: '',
      privacy: 'Public'
    };
  }

  savePostChanges(postId: string) {
    if (!this.editPostForm.content.trim()) {
      alert('Post content cannot be empty');
      return;
    }

    const updateData = {
      content: {
        text: this.editPostForm.content
      },
      privacy: this.editPostForm.privacy
    };

    this.http.put(`http://localhost:3000/api/posts/${postId}`, updateData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: response => {
        console.log('Post updated successfully:', response);
        this.cancelPostEditing();
        this.loadPosts(); // Reload posts to show updated content
        alert('Post updated successfully!');
      },
      error: err => {
        console.error('Error updating post:', err);
        alert('Failed to update post. Please try again.');
      }
    });
  }

  deletePost(post: Post) {
    if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      this.http.delete(`http://localhost:3000/api/posts/${post._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }).subscribe({
        next: response => {
          console.log('Post deleted successfully:', response);
          this.loadPosts(); // Reload posts to remove deleted post
          alert('Post deleted successfully!');
        },
        error: err => {
          console.error('Error deleting post:', err);
          alert('Failed to delete post. Please try again.');
        }
      });
    }
  }

  // Followers/Following modal methods
  showFollowers() {
    if (!this.user?._id) return;
    
    this.loadingFollowers = true;
    this.showFollowersModal = true;
    const token = localStorage.getItem('token');

    this.http.get<any>(`http://localhost:3000/api/users/${this.user._id}/followers`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: response => {
        this.followersList = response || [];
        this.loadingFollowers = false;
        console.log('Loaded followers:', this.followersList);
      },
      error: err => {
        console.error('Error loading followers:', err);
        this.followersList = [];
        this.loadingFollowers = false;
      }
    });
  }

  showFollowing() {
    if (!this.user?._id) return;
    
    this.loadingFollowing = true;
    this.showFollowingModal = true;
    const token = localStorage.getItem('token');

    this.http.get<any>(`http://localhost:3000/api/users/${this.user._id}/followings`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: response => {
        this.followingsList = response || [];
        this.loadingFollowing = false;
        console.log('Loaded following:', this.followingsList);
      },
      error: err => {
        console.error('Error loading following:', err);
        this.followingsList = [];
        this.loadingFollowing = false;
      }
    });
  }

  closeFollowersModal() {
    this.showFollowersModal = false;
    this.followersList = [];
  }

  closeFollowingModal() {
    this.showFollowingModal = false;
    this.followingsList = [];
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
}
