import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PrStatusEnum } from "@shared/enums/pr-status.enum";
import { ProcurementIncomingPrWrapperService } from "@shared/services/local-services/wrapper/procurement-incoming-pr.service";
import { map, Observable, switchMap, timer } from "rxjs";

@Component({
	selector: "app-incoming-pr-layout",
	templateUrl: "./incoming-pr-layout.component.html",
	styleUrls: ["./incoming-pr-layout.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncomingPrLayoutComponent implements OnInit {
	protected toggleListUrl = [
		`/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementIncomingPR}/list/pending`,
		`/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementIncomingPR}/list/completed`
	];
	protected listingTabList: Array<{ tabName: string; icon: string; path: string; count$: Observable<number> }> = [
		{
			tabName: "pending",
			icon: "timer",
			path: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementIncomingPR}/list/pending`,
			count$: timer(0).pipe(
				switchMap(() => this._procurementIncomingPrWrapperService.getPrStatusEnum()),
				switchMap(res => {
					const enumData = res
						.filter(element => element.label === PrStatusEnum.PR_SENT)
						.map(element => element.value as any);

					return this._procurementIncomingPrWrapperService.getIncomingPrList({
						page_no: 1,
						page_size: DEFAULT_PAGE_SIZE,
						pr_status: enumData
					});
				}),
				map(res => res.total_elements)
			)
		},
		{
			tabName: "completed",
			icon: "check",
			path: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementIncomingPR}/list/completed`,
			count$: timer(0).pipe(
				switchMap(() => this._procurementIncomingPrWrapperService.getPrStatusEnum()),
				switchMap(res => {
					const enumData = res
						.filter(element => element.label === PrStatusEnum.PO_GENERATED || element.label === PrStatusEnum.CANCELED)
						.map(element => element.value as any);

					return this._procurementIncomingPrWrapperService.getIncomingPrList({
						page_no: 1,
						page_size: DEFAULT_PAGE_SIZE,
						pr_status: enumData
					});
				}),
				map(res => res.total_elements)
			)
		}
	];

	constructor(
		protected router: Router,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _procurementIncomingPrWrapperService: ProcurementIncomingPrWrapperService
	) {}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("incoming_pr", {}, "procurement"),
			items: [
				{
					label: this._translocoService.selectTranslate("procurement", {}, "procurement"),
					url: `/${MAIN_MENU_ROUTES.procurement}`
				},
				{
					label: this._translocoService.selectTranslate("incoming_pr", {}, "procurement"),
					url: `/${MAIN_MENU_ROUTES.procurement}`
				}
			]
		});
	}
}
