import { takeUntil } from "rxjs/operators";

import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
  selector: 'app-tab-link-v2',
  templateUrl: './tab-link-v2.component.html',
  styleUrls: ['./tab-link-v2.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TabLinkV2Component  extends BaseUiComponent implements OnInit, OnDestroy {
  @Input() link = "";
	@Input() queryParams: { [key: string]: string } | undefined = {};
	@Input() isActive: boolean = false;
	@Input() isSingleTab = false;
	@Input() icon = "";
	@Input() size: string = "xs";
	@Input() customerClass: string = "";
	@Input() descriptionClass: string = "";
	@Input() descriptionContent: string | number = "";

	@Input() badge: IChipSet[] | string | number | null = null;

	@Output() clicked = new EventEmitter<void>();

	constructor(private router: Router, private route: ActivatedRoute) {
		super();
	}

	ngOnInit() {
		this.setDefaultActiveItem();
		this.handleNavigationEvents();
	}

	override ngOnDestroy() {
		super.ngOnDestroy();
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
	}

	private handleNavigationEvents() {
		this.router.events.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: event => {
				if (event instanceof NavigationEnd) {
					this.setDefaultActiveItem();
				}
			}
		});
	}

	tabClicked() {
		this.clicked.emit();
	}

	private setDefaultActiveItem() {
		if (this.isSingleTab) {
			this.isActive = this.link === this.route.snapshot.firstChild?.routeConfig?.path;
		}
	}
}
