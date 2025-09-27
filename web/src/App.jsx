import React, { useEffect } from 'react'
import { useStore } from './store/useStore'
import TopBar from './components/TopBar'
import EditorRuta from './components/EditorRuta'

export default function App() {
  const { initAuth, listRoadmaps, currentRoadmapId, loadRoadmap } = useStore()

  useEffect(() => { initAuth() }, [])
  useEffect(() => { listRoadmaps() }, [])
  useEffect(() => { if (currentRoadmapId) loadRoadmap(currentRoadmapId) }, [currentRoadmapId])

  return (
    <div className="h-screen flex flex-col">
      <TopBar />
      <div className="flex-1">
        <EditorRuta />
      </div>
    </div>
  )
}
