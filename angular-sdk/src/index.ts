import { Injectable, Component, Input } from '@angular/core';
import { from, Observable } from 'rxjs';
import { ButtrBaseClient } from '@buttrbase/js-sdk';

@Injectable({
  providedIn: 'root'
})
export class ButtrBaseService {
  private client!: ButtrBaseClient;

  init(baseURL: string, token?: string) {
    this.client = new ButtrBaseClient(baseURL);
    if (token) this.client.setToken(token);
  }

  getPosts(params?: any): Observable<any[]> {
    return from(this.client.blog.listPosts(params));
  }

  getCustomVariable(key: string): Observable<any> {
    return from(this.client.customVariables.get(key));
  }
}

@Component({
  selector: 'buttrbase-image',
  standalone: true,
  template: `
    <picture [class]="className">
      <source [srcset]="baseUrl + '?w=' + width + '&fmt=avif'" type="image/avif">
      <source [srcset]="baseUrl + '?w=' + width + '&fmt=webp'" type="image/webp">
      <img [src]="baseUrl + '?w=' + width" [alt]="alt" loading="lazy">
    </picture>
  `
})
export class ButtrBaseImageComponent {
  @Input({ required: true }) assetId!: string;
  @Input() width: number = 800;
  @Input() alt: string = '';
  @Input() className: string = '';

  get baseUrl() {
    return `https://cdn.buttrbase.com/assets/${this.assetId}`;
  }
}
