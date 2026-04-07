import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Post {
  _id: string;
  createdBy: {
    _id: string;
    Uname?: string;
    profileImage?: string | {
      fileName?: string;
      path?: string;
      url?: string;
      uploadDate?: string;
    };
  };
  content?: {
    text?: string;
    media?: {
      url: string;
      mediaType: string;
    };
  };
  text?: string; // fallback if content is not structured
  media?: {
    url: string;
    mediaType: string;
  }; // fallback if media is not in content
  privacy?: string;
  likes?: string[]; // Array of user IDs who liked the post
  likesCount: number;
  shareCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  isLikedByCurrentUser?: boolean;
  isFollowingCreator?: boolean;
  isOwnPost?: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class HomeComponent implements OnInit {
  posts: Post[] = [];
  commentText: string = '';
  selectedPostId: string | null = null;
  newPostContent = '';
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  currentUserId: string | null = null;
  selectedPrivacy: string = 'Public'; // Default privacy setting
  comments: { [postId: string]: any[] } = {}; // Store comments for each post
  showAllComments: { [postId: string]: boolean } = {}; // Track show more/less state
  replyText: { [commentId: string]: string } = {}; // Store reply text for each comment
  showReplyBox: { [commentId: string]: boolean } = {}; // Track reply box visibility
  isTyping: boolean = false; // Track if user is typing in comment input
  typingTimer: any = null; // Timer for typing indicator

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.getCurrentUserId();
    this.loadPosts();
  }

  getCurrentUserId() {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        // Decode the JWT token to get user ID
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.currentUserId = payload._id;
        console.log('Current user ID:', this.currentUserId);
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }

  loadPosts() {
    const token = localStorage.getItem('token');
    console.log('Token:', token);
    console.log('Making request to:', 'http://localhost:3000/api/posts/');

    const headers = { Authorization: `Bearer ${token}` };
    console.log('Headers:', headers);

    this.http.get<any>('http://localhost:3000/api/posts/', { headers }).subscribe({
      next: response => {
        console.log('Posts loaded successfully:', response);
        console.log('Raw post data:', JSON.stringify(response.data, null, 2));
        console.log('Current user ID for like checking:', this.currentUserId);

        // Process posts to add follow-related properties
        this.posts = response.data.map((post: any) => {
          console.log(`Post ${post._id} - isLikedByCurrentUser from backend:`, post.isLikedByCurrentUser);
          console.log(`Post ${post._id} - likes array:`, post.likes);
          
          return {
            ...post,
            isOwnPost: post.createdBy._id === this.currentUserId,
            isFollowingCreator: false, // Will be updated when we implement follow checking
            // Ensure isLikedByCurrentUser is properly set from backend
            isLikedByCurrentUser: post.isLikedByCurrentUser || false
          };
        });

        console.log('First post after mapping:', JSON.stringify(this.posts[0], null, 2));
      },
      error: err => {
        console.log('Request failed!');
        console.log('Status:', err.status);
        console.log('Error:', err.error);
        console.log('Full error object:', err);
      }
    });
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;

      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  createPost() {
    if (!this.newPostContent.trim() && !this.selectedImage) return;

    // Use FormData to send both text and file
    const formData = new FormData();

    // Send text directly (backend will handle content structure)
    formData.append('text', this.newPostContent);

    // Add privacy setting
    formData.append('privacy', this.selectedPrivacy);

    // Add the file if one is selected - use 'media' as the field name to match multer setup
    if (this.selectedImage) {
      formData.append('media', this.selectedImage);
    }

    console.log('Sending post data with FormData');
    console.log('Text content:', this.newPostContent);
    console.log('Privacy:', this.selectedPrivacy);
    console.log('Has image:', !!this.selectedImage);

    this.http.post('http://localhost:3000/api/posts/', formData, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
        // Don't set Content-Type, let the browser set it for FormData
      }
    }).subscribe({
      next: (response) => {
        console.log('Post created successfully:', response);
        this.newPostContent = '';
        this.selectedImage = null;
        this.imagePreview = null;
        this.selectedPrivacy = 'Public'; // Reset to default

        // Force reload posts
        this.loadPosts();
      },
      error: err => {
        console.log('Error creating post:', err);
      }
    });
  }

  likePost(post: Post, event?: Event) {
    const token = localStorage.getItem('token');

    if (!token) {
      console.error('No authentication token found');
      alert('Please log in to like posts');
      return;
    }

    // Check if post is already liked by current user
    const isCurrentlyLiked = post.isLikedByCurrentUser;
    const endpoint = isCurrentlyLiked ? 'unlike' : 'like';

    console.log(`=== LIKE DEBUG INFO ===`);
    console.log(`Attempting to ${endpoint} post:`, post._id);
    console.log('Post owner:', post.createdBy.Uname);
    console.log('Currently liked (from post object):', isCurrentlyLiked);
    console.log('Post likes array:', post.likes);
    console.log('Current user ID:', this.currentUserId);
    console.log('Post likes count:', post.likesCount);
    console.log(`======================`);

    this.http.put(`http://localhost:3000/api/posts/${post._id}/${endpoint}`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }).subscribe({
      next: (response) => {
        console.log(`${endpoint} successful:`, response);

        if (isCurrentlyLiked) {
          // Was liked, now unliked
          post.likesCount = Math.max(0, post.likesCount - 1);
          post.isLikedByCurrentUser = false;
        } else {
          // Was not liked, now liked
          post.likesCount++;
          post.isLikedByCurrentUser = true;
          // Add heart animation effect at click position
          if (event) {
            this.triggerHeartAnimation(event);
          } else {
            this.triggerHeartAnimation();
          }
        }
      },
      error: (err) => {
        console.error(`Error ${endpoint}ing post:`, err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.error);

        // Show user-friendly error message
        if (err.status === 401) {
          alert('Authentication failed. Please log in again.');
        } else if (err.status === 403) {
          alert('You do not have permission to like this post.');
        } else if (err.status === 404) {
          alert('Post not found.');
        } else if (err.error?.message === 'You already liked this post') {
          // Handle already liked case - refresh post state from server
          console.log('Post was already liked, refreshing state from server');
          this.refreshPostLikeStatus(post._id);
        } else if (err.error?.message === 'you didnt like this post') {
          // Handle already unliked case - refresh post state from server
          console.log('Post was already unliked, refreshing state from server');
          this.refreshPostLikeStatus(post._id);
        } else {
          alert(`Failed to ${endpoint} post. Please try again.`);
        }
      }
    });
  }

  private triggerHeartAnimation(event?: Event) {
    // Create floating heart animation
    const heart = document.createElement('div');
    heart.innerHTML = '❤️';
    heart.className = 'heart-float';
    heart.style.position = 'fixed';
    heart.style.fontSize = '20px';
    heart.style.zIndex = '9999';
    heart.style.pointerEvents = 'none';

    if (event && event.target) {
      // Position heart at click location
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      heart.style.left = (rect.left + rect.width / 2) + 'px';
      heart.style.top = (rect.top + rect.height / 2) + 'px';
    } else {
      // Fallback to random position
      heart.style.left = Math.random() * window.innerWidth + 'px';
      heart.style.top = '50%';
    }

    document.body.appendChild(heart);

    // Remove the element after animation
    setTimeout(() => {
      if (heart.parentNode) {
        heart.parentNode.removeChild(heart);
      }
    }, 1000);
  }

  sharePost(post: Post) {
    this.http.put(`http://localhost:3000/api/posts/${post._id}/share`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe(() => {
      post.shareCount++;
    });
  }

  toggleCommentBox(postId: string) {
    if (this.selectedPostId === postId) {
      this.selectedPostId = null;
    } else {
      this.selectedPostId = postId;
      this.commentText = '';
      this.loadComments(postId);
    }
  }

  loadComments(postId: string) {
    this.http.get<any>(`http://localhost:3000/api/comments/${postId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: (response) => {
        this.comments[postId] = response || [];
        
        // Add user-specific like status to each comment
        this.comments[postId].forEach(comment => {
          comment.isLikedByUser = this.isCommentLikedByUser(comment);
        });
        
        console.log('Comments loaded for post:', postId, this.comments[postId]);
      },
      error: (err) => {
        console.error('Error loading comments:', err);
        this.comments[postId] = [];
      }
    });
  }

  showCommentBox(postId: string) {
    this.selectedPostId = postId;
    this.commentText = '';
  }

  addComment(post: Post) {
    if (!this.commentText.trim()) return;
    this.http.post(`http://localhost:3000/api/comments/${post._id}`, {
      text: this.commentText
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: (response) => {
        console.log('Comment added successfully:', response);
        post.commentsCount++;
        this.commentText = '';
        // Reload comments to show the new comment
        this.loadComments(post._id);
      },
      error: (err) => {
        console.error('Error adding comment:', err);
        alert('Failed to add comment. Please try again.');
      }
    });
  }

  // Comment-related methods
  getDisplayedComments(postId: string): any[] {
    const allComments = this.comments[postId] || [];
    if (this.showAllComments[postId]) {
      return allComments;
    }
    return allComments.slice(0, 3); // Show only first 3 comments initially
  }

  toggleShowAllComments(postId: string) {
    this.showAllComments[postId] = !this.showAllComments[postId];
  }

  getCurrentUserInitial(): string {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return (payload.Uname || payload.username || 'U').charAt(0).toUpperCase();
      } catch (error) {
        return 'U';
      }
    }
    return 'U';
  }

  onCommentKeyPress(event: KeyboardEvent, post: Post) {
    if (event.key === 'Enter' && this.commentText.trim()) {
      this.addComment(post);
    }
  }

  likeComment(comment: any) {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in to like comments');
      return;
    }

    this.http.patch(`http://localhost:3000/api/comments/${comment._id}/like`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (response: any) => {
        console.log('Comment like toggled:', response);
        // Toggle the like status and update count
        if (comment.isLikedByUser) {
          comment.likesCount = Math.max(0, (comment.likesCount || 0) - 1);
          comment.isLikedByUser = false;
        } else {
          comment.likesCount = (comment.likesCount || 0) + 1;
          comment.isLikedByUser = true;
        }
      },
      error: (err) => {
        console.error('Error toggling comment like:', err);
        alert('Failed to like comment. Please try again.');
      }
    });
  }

  followUser(post: Post) {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in to follow users');
      return;
    }

    // Get current user ID from token
    let currentUserId = '';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload._id;
    } catch (error) {
      console.error('Error decoding token:', error);
      alert('Invalid token. Please log in again.');
      return;
    }

    // Check if user is trying to follow themselves
    if (currentUserId === post.createdBy._id) {
      alert('You cannot follow yourself!');
      return;
    }

    console.log('Following user:', post.createdBy.Uname);
    console.log('Current user ID:', currentUserId);
    console.log('Target user ID:', post.createdBy._id);

    this.http.post(`http://localhost:3000/api/users/${post.createdBy._id}/follow`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        console.log('Follow successful:', response);
        post.isFollowingCreator = true;
      },
      error: (err) => {
        console.error('Error following user:', err);
        
        // Handle specific error messages
        if (err.error && err.error.error) {
          if (err.error.error === "can't follow your self") {
            alert('You cannot follow yourself!');
          } else if (err.error.error === "you are allready follow him") {
            alert('You are already following this user!');
            post.isFollowingCreator = true; // Update UI state
          } else {
            alert('Failed to follow user: ' + err.error.error);
          }
        } else {
          alert('Failed to follow user. Please try again.');
        }
      }
    });
  }

  unfollowUser(post: Post) {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in to unfollow users');
      return;
    }

    // Get current user ID from token
    let currentUserId = '';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload._id;
    } catch (error) {
      console.error('Error decoding token:', error);
      alert('Invalid token. Please log in again.');
      return;
    }

    console.log('Unfollowing user:', post.createdBy.Uname);
    console.log('Current user ID:', currentUserId);
    console.log('Target user ID:', post.createdBy._id);

    this.http.post(`http://localhost:3000/api/users/${post.createdBy._id}/unfollow`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        console.log('Unfollow successful:', response);
        post.isFollowingCreator = false;
      },
      error: (err) => {
        console.error('Error unfollowing user:', err);
        
        // Handle specific error messages
        if (err.error && err.error.msg) {
          if (err.error.msg === "you can't unfollow your self") {
            alert('You cannot unfollow yourself!');
          } else if (err.error.msg === " you don't follow this user") {
            alert('You are not following this user!');
            post.isFollowingCreator = false; // Update UI state
          } else {
            alert('Failed to unfollow user: ' + err.error.msg);
          }
        } else {
          alert('Failed to unfollow user. Please try again.');
        }
      }
    });
  }

  // Reply functionality methods
  toggleReplyBox(commentId: string) {
    this.showReplyBox[commentId] = !this.showReplyBox[commentId];
    if (this.showReplyBox[commentId]) {
      // Initialize the reply text for this comment
      if (!this.replyText[commentId]) {
        this.replyText[commentId] = '';
      }
    }
  }

  // Method to handle reply text changes
  onReplyTextChange(commentId: string, value: string) {
    this.replyText[commentId] = value;
    console.log('Reply text changed for comment', commentId, ':', value);
  }

  // Simplified input change handler
  onReplyInputChange(commentId: string, value: string) {
    console.log('Input change detected for comment', commentId, ':', value);
    this.replyText[commentId] = value;
  }

  // Method to get reply text
  getReplyText(commentId: string): string {
    return this.replyText[commentId] || '';
  }

  // Improved addReply method that works with template reference
  addReplyWithInput(parentCommentId: string, postId: string, inputElement: HTMLInputElement) {
    const replyContent = inputElement.value.trim();
    console.log('Adding reply with content:', replyContent);
    
    if (!replyContent) {
      console.log('No content to send');
      return;
    }

    this.http.post(`http://localhost:3000/api/comments/${parentCommentId}/reply`, {
      text: replyContent
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: (response) => {
        console.log('Reply added successfully:', response);
        inputElement.value = ''; // Clear the input
        this.replyText[parentCommentId] = '';
        this.showReplyBox[parentCommentId] = false;
        // Reload comments to show the new reply
        this.loadComments(postId);
      },
      error: (err) => {
        console.error('Error adding reply:', err);
        alert('Failed to add reply. Please try again.');
      }
    });
  }

  addReply(parentCommentId: string, postId: string) {
    const replyContent = this.replyText[parentCommentId];
    if (!replyContent?.trim()) return;

    this.http.post(`http://localhost:3000/api/comments/${parentCommentId}/reply`, {
      text: replyContent
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe({
      next: (response) => {
        console.log('Reply added successfully:', response);
        this.replyText[parentCommentId] = '';
        this.showReplyBox[parentCommentId] = false;
        // Reload comments to show the new reply
        this.loadComments(postId);
      },
      error: (err) => {
        console.error('Error adding reply:', err);
        alert('Failed to add reply. Please try again.');
      }
    });
  }

  // Debug method to check reply text state
  debugReplyText(commentId: string) {
    console.log('Debug - Reply text for', commentId, ':', this.replyText[commentId]);
    console.log('Debug - All reply texts:', this.replyText);
    console.log('Debug - Show reply box state:', this.showReplyBox);
  }

  isCommentLikedByUser(comment: any): boolean {
    return comment.likes && this.currentUserId && comment.likes.includes(this.currentUserId);
  }

  getPrivacyIcon(privacy: string | undefined): string {
    switch (privacy) {
      case 'Public':
        return 'fas fa-globe-americas';
      case 'Friends':
        return 'fas fa-users';
      case 'OnlyMe':
        return 'fas fa-lock';
      default:
        return 'fas fa-globe-americas';
    }
  }

  getMediaUrl(mediaPath: string | undefined): string {
    if (!mediaPath) return '';
    if (mediaPath.startsWith('http')) return mediaPath;
    // The backend serves uploads at /uploads, and files are stored in uploads/posts/
    return `http://localhost:3000/${mediaPath}`;
  }

  getProfileImageUrl(profileImage: string | { fileName?: string; path?: string; url?: string; uploadDate?: string } | undefined): string {
    if (!profileImage) return '';
    
    // Handle string type (legacy support)
    if (typeof profileImage === 'string') {
      if (profileImage.startsWith('http')) return profileImage;
      return `http://localhost:3000/uploads/${profileImage}`;
    }
    
    // Handle object type with fileName property
    if (profileImage.fileName) {
      return `http://localhost:3000/uploads/${profileImage.fileName}`;
    }
    
    // Handle object type with url property (fallback)
    if (profileImage.url) {
      if (profileImage.url.startsWith('http')) return profileImage.url;
      return `http://localhost:3000/${profileImage.url}`;
    }
    
    return '';
  }

  // Method to refresh like status for a specific post
  refreshPostLikeStatus(postId: string) {
    const token = localStorage.getItem('token');
    if (!token) return;

    this.http.get<any>(`http://localhost:3000/api/posts/${postId}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: response => {
        const updatedPost = response.data;
        const postIndex = this.posts.findIndex(p => p._id === postId);
        if (postIndex !== -1) {
          this.posts[postIndex].isLikedByCurrentUser = updatedPost.isLikedByCurrentUser;
          this.posts[postIndex].likesCount = updatedPost.likesCount;
          this.posts[postIndex].likes = updatedPost.likes;
          console.log('Refreshed like status for post:', postId, 'isLiked:', updatedPost.isLikedByCurrentUser);
        }
      },
      error: err => {
        console.error('Error refreshing post like status:', err);
      }
    });
  }
}
