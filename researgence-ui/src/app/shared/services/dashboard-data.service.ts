import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { FacultiesService } from '../../components/faculties/faculties.service';
import { shareReplay, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DashboardDataService {

  private dashboardDataCache$ = new BehaviorSubject<any>(null);
  private apiCall$: Observable<any> | null = null;
  private lastParams: string = '';

  constructor(private facultiesService: FacultiesService) { }

  /**
   * Gets dashboard data - makes API call only once per user
   * Subsequent calls return cached data immediately
   */
  getDashboardData(universityId: any, roleId: any, userId: any): Observable<any> {
    const currentParams = `${universityId}_${roleId}_${userId}`;

    // If user/params changed, clear cache
    if (currentParams !== this.lastParams) {
      this.apiCall$ = null;
      this.lastParams = currentParams;
    }

    // If no cached request, make new API call
    if (!this.apiCall$) {
      this.apiCall$ = this.facultiesService.GetDashboard(universityId, roleId, userId).pipe(
        tap(data => this.dashboardDataCache$.next(data)),  // Update cache
        shareReplay(1)  // Cache the response for all subscribers
      );
    }

    return this.apiCall$;
  }

  /**
   * Get cached data without subscribing
   */
  getCachedData(): any {
    return this.dashboardDataCache$.value;
  }

  /**
   * Clear cache - use when user logs out or switches
   */
  clearCache(): void {
    this.apiCall$ = null;
    this.lastParams = '';
    this.dashboardDataCache$.next(null);
  }
}
