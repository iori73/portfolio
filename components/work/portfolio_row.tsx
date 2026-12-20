export default function PortfolioRow() {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-8">
          <div className="space-y-2">
            <h3 lang="en" className="text-gray-500 text-body">Timeline</h3>
            <p lang="en" className="text-body-lg">Feb 14, 2024 - Feb 15, 2024</p>
          </div>
  
          <div className="space-y-2">
            <h3 lang="en" className="text-gray-500 text-body">My Role</h3>
            <p lang="en" className="text-body-lg">UI, UX, Intern</p>
          </div>
  
          <div className="space-y-2">
            <h3 lang="en" className="text-gray-500 text-body">Team</h3>
            <p lang="en" className="text-body-lg">Solo</p>
          </div>
  
          <div className="space-y-2">
            <h3 lang="en" className="text-gray-500 text-body">Deliverables</h3>
            <p lang="en" className="text-body-lg">Wireframes</p>
          </div>
        </div>
      </div>
    )
  }
  
  