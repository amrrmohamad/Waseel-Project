import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Message {
  id: string;
  from: string;
  to: string;
  content: string;
  createdAt: string;
}

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class MessagesComponent implements OnInit {
  messages: Message[] = [];
  newMessage = '';
  selectedUserId: string | null = null;
  users: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.http.get<any[]>('http://localhost:3000/user/search?query=', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe(users => {
      this.users = users;
    });
  }

  selectUser(userId: string) {
    this.selectedUserId = userId;
    this.loadMessages(userId);
  }

  loadMessages(userId: string) {
    this.http.get<Message[]>(`http://localhost:3000/messages/${userId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe(messages => {
      this.messages = messages;
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedUserId) return;
    this.http.post(`http://localhost:3000/messages/${this.selectedUserId}`, {
      content: this.newMessage
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).subscribe(() => {
      this.messages.push({
        id: Math.random().toString(),
        from: 'me',
        to: this.selectedUserId!,
        content: this.newMessage,
        createdAt: new Date().toISOString()
      });
      this.newMessage = '';
    });
  }
}
