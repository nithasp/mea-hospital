import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { IpdDischargeSummaryOperationViewModel } from "@shared/models/view/ipd-discharge-summary-operation.view";
import { ORRequestViewModel } from "@shared/models/view/or-request.view";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OrRequestWrapperService } from "@shared/services/local-services/wrapper/or-request-wrapper.service";
import { BehaviorSubject, concatMap, map, Observable, switchMap, tap, timer } from "rxjs";

@Component({
	selector: "app-operation",
	templateUrl: "./operation.component.html",
	styleUrls: ["./operation.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class OperationComponent extends BaseComponent implements OnInit {
	protected orReviews$: Observable<Array<IpdDischargeSummaryOperationViewModel>> = timer(0).pipe(
		switchMap(() => this._loadmoreTrigger$),
		concatMap(res =>
			this._orRequestWrapperService.getAllORRequestList({
				page_no: res,
				page_size: DEFAULT_PAGE_SIZE,
				sort_as: "asc",
				sort_on: "updated_at",
				admission_no: this._ipdRequestStateService.currentIPDAdmission?.an!
			})
		),
		tap(res => {
			this._totalElements = res.total_elements;
		}),
		map(res => (res?.content ?? []) as Array<ORRequestViewModel>),
		map(res => {
			return res.flatMap(element => IpdDischargeSummaryOperationViewModel.mapFromViewModel(element));
		}),
		tap(res => {
			this._chunkOrReviews = [...this._chunkOrReviews, ...res];
		}),
		map(res => this._chunkOrReviews)
	);
	protected readonly ScrollTypeEnum = ScrollTypeEnum;

	private _loadmoreTrigger$: BehaviorSubject<number> = new BehaviorSubject<number>(1);
	private _totalElements: number;
	private _chunkOrReviews: Array<IpdDischargeSummaryOperationViewModel> = [];

	constructor(
		private _ipdRequestStateService: IPDRequestStateService,
		private _orRequestWrapperService: OrRequestWrapperService,
		private _scrollService: ScrollService
	) {
		super();
		this._scrollListener();
	}

	ngOnInit() {}

	private _scrollListener() {
		let count = 1;
		this._scrollService
			.scrollEvent()
			.pipe(this.pickUntil())
			.subscribe((identifier: string) => {
				const maxPageSize = Math.ceil(this._totalElements / DEFAULT_PAGE_SIZE);

				if (identifier === ScrollTypeEnum.IPD_DISCHARGE_SUMMARY_OPERATION && count !== maxPageSize) {
					count++;
					this._loadmoreTrigger$.next(count);
				}
			});
	}
}
