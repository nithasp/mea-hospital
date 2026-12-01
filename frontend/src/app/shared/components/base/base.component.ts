import { Observable, OperatorFunction, Subject, Subscription } from "rxjs";
import { debounceTime, distinctUntilChanged, take, takeUntil } from "rxjs/operators";

import { Component, inject, OnDestroy } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { NavigationExtras, Router } from "@angular/router";
import {
	EMAIL_ERROR_MESSAGE,
	FILTER_SEARCH_TEXT_PLACEHOLDER,
	NO_CHANGES_MESSAGE,
	PHONE_NUMBER_ERROR_MESSAGE,
	PLACEHOLDER_TEXT,
	REQUIRED_FILE_ERROR_MESSAGE
} from "@shared/constants/form-field";
import { getLatestUpdationInfo } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";
import { DEBOUNCE_TIME } from "@shared/constants/utility";

@Component({
	selector: "app-base-subscription-handler",
	template: "",
	standalone: true
})
export class BaseComponent implements OnDestroy {
	isDefaultPageSet = false;
	latestUpdatedAt?: string;
	latestUpdatedBy?: IRecordedBy;

	requiredFileErrorMessage = REQUIRED_FILE_ERROR_MESSAGE;
	emailErrorMessage = EMAIL_ERROR_MESSAGE;
	noChangesMessage = NO_CHANGES_MESSAGE;
	placeholderText = PLACEHOLDER_TEXT;
	phoneNumberError = PHONE_NUMBER_ERROR_MESSAGE;
	filterSearchTextPlaceholderText = FILTER_SEARCH_TEXT_PLACEHOLDER;
	unsubscribe$ = new Subject<void>();
	private scrollService = inject(ScrollService);
	subscriptionList: Subscription;

	pickFirstOrUntil<T>(): OperatorFunction<T, T> {
		return (source: Observable<T>) => source.pipe(takeUntil(this.unsubscribe$), take(1));
	}

	pickUntil<T>(): OperatorFunction<T, T> {
		return (source: Observable<T>) => source.pipe(takeUntil(this.unsubscribe$));
	}

  formControlChangePickUntil<T>(): OperatorFunction<T, T> {
		return (source: Observable<T>) => source.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged());
	}

	setFilterPage(pageConfig: ICommonFilters, data: PageEvent) {
		if (data.pageSize !== pageConfig.q.pageSize) {
			pageConfig.page = 1;
		} else {
			pageConfig.page = data.pageIndex + 1;
		}
		pageConfig.q.pageSize = data.pageSize;
		this.isDefaultPageSet = true;
	}

	setFilterPageV2(pageConfig: ICommonFiltersV2, data: PageEvent) {
		if (data.pageSize !== pageConfig.page_size) {
			pageConfig.page_no = 1;
		} else {
			pageConfig.page_no = data.pageIndex + 1;
		}
		pageConfig.page_size = data.pageSize;
		this.isDefaultPageSet = true;
	}

	unsubscribeSubscriptionList() {
		this.subscriptionList?.unsubscribe();
	}

	scrollListener(scrollIdentifier: string, totalCount: number, pageSize: number, scrollCallback: () => any) {
		let count = 1;
		const maxPageSize = Math.ceil(totalCount / pageSize);
		this.scrollService
			.scrollEvent()
			.pipe(this.pickUntil())
			.subscribe((identifier: string) => {
				if (identifier === scrollIdentifier && count !== maxPageSize) {
					scrollCallback();
					count++;
				}
			});
	}

	setSortFields(pageConfig: ICommonFilters, sortInfo: Sort) {
		if (!sortInfo.direction) {
			pageConfig.q.sort = {};
		} else {
			pageConfig.q.sort = {
				[sortInfo.active]: { dir: sortInfo.direction, index: 1 }
			};
		}
	}

	setSortFieldsV2(pageConfig: ICommonFiltersV2, sortInfo: Sort) {
		if (!sortInfo.direction) {
			delete pageConfig.sort_as;
			delete pageConfig.sort_on;
		} else {
			pageConfig.sort_on = sortInfo.active;
			pageConfig.sort_as = sortInfo.direction;
		}
	}

	setUpdatedAtInfo(data: (ConcurrencyRequest | undefined | null)[]) {
		const latestUpdatedAtInfo = getLatestUpdationInfo(data);
		if (latestUpdatedAtInfo) {
			this.latestUpdatedAt = latestUpdatedAtInfo.updatedAt;
			this.latestUpdatedBy = latestUpdatedAtInfo.updatedBy;
		}
	}

	setDefaultPage(pageConfig: ICommonFilters) {
		pageConfig.page = window.history.state.page || 1;
	}

	handlePageOnFiltersChange(pageConfig: ICommonFilters) {
		if (this.isDefaultPageSet) {
			pageConfig.page = 1;
		} else {
			this.isDefaultPageSet = true;
		}
	}

	setDefaultPageV2(pageConfig: ICommonFiltersV2) {
		pageConfig.page_no = window.history.state.page_no || 1;
	}

	handlePageOnFiltersChangeV2(pageConfig: ICommonFiltersV2) {
		if (this.isDefaultPageSet) {
			pageConfig.page_no = 1;
		} else {
			this.isDefaultPageSet = true;
		}
	}

	navigateFromListingWithPageState(router: Router, commands: any[], page?: number, extras?: NavigationExtras) {
		const navigationExtras: NavigationExtras = extras ? extras : {};
		navigationExtras.state = { page: page || 1 };
		router.navigate(commands, navigationExtras).then();
	}

	navigateToListingWithPageState(router: Router, commands: any[], extras?: NavigationExtras) {
		const navigationExtras: NavigationExtras = extras ? extras : {};
		navigationExtras.state = { page: window.history.state.page || 1 };
		router.navigate(commands, navigationExtras).then();
	}

	ngOnDestroy() {
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
	}
}
