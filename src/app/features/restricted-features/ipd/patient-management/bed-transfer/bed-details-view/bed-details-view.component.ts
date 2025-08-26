import { Component, Input, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';

@Component({
  selector: 'app-bed-details-view',
  templateUrl: './bed-details-view.component.html',
  styleUrls: ['./bed-details-view.component.scss']
})
export class BedDetailsViewComponent extends BaseComponent implements OnInit {
  @Input() data: any;
	@Input() updatedInfo: any;

  constructor() {
		super();
	}

	ngOnInit(): void {
	
	}

  get requestingInfo() {
		return this.updatedInfo;
	}

}
