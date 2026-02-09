
# --- Color Constants for visibility ---
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚚 Logistics Dispatch System - Orchestrator${NC}"

# 1. Dependency Check
if ! [ -x "$(command -v docker-compose)" ]; then
  echo -e "${RED}Error: docker-compose is not installed.${NC}" >&2
  exit 1
fi

# 2. Setup Directories and Seeds
setup_env() {
    echo -e "${BLUE}Checking directories and seeds...${NC}"
    mkdir -p ./client/frontend-next ./services/dispatch ./services/worker seeds
    
    if [ ! -f "seeds/orders.json" ]; then
        echo -e "${RED}Warning: seeds/orders.json missing. Creating empty file.${NC}"
        echo "[]" > seeds/orders.json
    fi
}

# 3. Execution Logic
case "$1" in
    "up")
        setup_env
        echo -e "${GREEN}Starting the stack...${NC}"
        docker-compose up --build -d
        echo -e "${GREEN}Frontend: http://localhost:3000${NC}"
        echo -e "${GREEN}Redis Insight: http://localhost:8001${NC}"
        ;;
    "down")
        echo -e "${BLUE}Stopping containers and wiping volumes...${NC}"
        docker-compose down -v
        ;;
    "test")
        echo -e "${BLUE}Running Backend TDD Suite...${NC}"
        cd services/dispatch && npm test
        cd ../../client/frontend-next && npm test
        ;;
    "logs")
        docker-compose logs -f
        ;;
    "restart")
        if [ -z "$2" ]; then
            echo -e "${RED}Usage: ./start.sh restart <service-name>${NC}"
        else
            docker-compose restart $2
        fi
        ;;
    *)
        echo "Usage: ./start.sh {up|down|test|logs|restart}"
        echo "  up      : Build and start the stack in background"
        echo "  down    : Stop the stack and delete data volumes"
        echo "  test    : Run all microservice tests"
        echo "  logs    : View real-time container logs"
        echo "  restart : Restart a specific service"
        exit 1
        ;;
esac