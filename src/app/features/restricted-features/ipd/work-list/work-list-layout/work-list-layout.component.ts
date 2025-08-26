import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-work-list-layout',
  templateUrl: './work-list-layout.component.html',
  styleUrls: ['./work-list-layout.component.scss']
})
export class WorkListLayoutComponent {

  currentUrl: string;

  constructor(
    private router: Router, private route: ActivatedRoute
  ){
    this.currentUrl = this.router.url;
  }

  buildTabLink(path: string): string {
    const baseUrl = this.currentUrl.split('?')[0];
    return `${baseUrl}/${path}`;
  }

}
