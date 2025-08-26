import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { Subject, takeUntil } from "rxjs";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { cloneDeep } from "lodash";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-inner-side-menu",
	standalone: true,
	imports: [CommonModule, TranslocoModule, CardComponent, IconComponent, RouterLink, RouterLinkActive],
	templateUrl: "./inner-side-menu.component.html",
	styleUrls: ["./inner-side-menu.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class InnerSideMenuComponent implements OnInit, OnChanges {
	@Output() menuTabChanged: EventEmitter<number> = new EventEmitter<number>();
	@Input() menuTabList: IInnerSideMenuList[];
	@Input() menuInfoIcon: boolean = true;
	@Input() menuFilterIcon: boolean = true;
	@Input() selectedTabIndex: number;

	private unSub$ = new Subject<void>();
	public displayMenuList: IInnerSideMenuList[];
	public selectedMenuTab: number = 0;

	constructor(public router: Router) {}

	ngOnInit() {
		this.router.events.pipe(takeUntil(this.unSub$)).subscribe(res => {
			this.removeUnMatchedMenu();
		});

		this.selectedMenuTab = this.selectedTabIndex ?? 0;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["menuTabList"]) {
			this.displayMenuList = cloneDeep(this.menuTabList);

			this.removeUnMatchedMenu();
		}
	}

	ngOnDestroy() {
		this.unSub$.next();
		this.unSub$.complete();
	}

	public menuTabClicked(tabIndex: number) {
		this.selectedMenuTab = tabIndex;
		this.menuTabChanged.emit(tabIndex);
	}

	private removeUnMatchedMenu() {
		if (this.displayMenuList.length == this.menuTabList.length) {
			const matchedList = this.menuTabList.filter(row => {
				if (row.isDynamic) {
					return row?.pathMatch && this.router.url.includes(row.pathMatch) ? true : false;
				} else {
					return true;
				}
			});

			this.displayMenuList = matchedList;
		}
	}
}
