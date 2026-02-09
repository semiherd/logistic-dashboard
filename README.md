# The Final Architecture Flow
    The lifecycle of an "Optimize" action:
        Frontend: User clicks "Optimize" in a VehicleColumn.
        BFF: Sends a POST request.
        Dispatch Service: XADD event to events:stream.
        Worker: Consumes event, calculates new route, XADD to results:stream.
        Result Service (The Bridge): Consumes results:stream.
        Hot State: Updates current_solution in Redis.
        SSE: Pushes the new current_solution to the Zustand Store.
        UI: React re-renders only the affected VehicleColumn thanks to the lazy-loading and memoization patterns we implemented.

# Hot State Loop:
    Frontend loses Wi-Fi. EventSource.onerror triggers.
    User continues to see the last known "Hot State".
    App shows "OFFLINE" status.
    Wi-Fi returns. connect() re-runs.
    Backend accepts the new connection.
    Frontend receives the latest SOLUTION_UPDATED and syncs the UI instantly.